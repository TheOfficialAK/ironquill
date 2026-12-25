// UI layout audit: drives every screen at several phone sizes and reports text that overlaps other text, runs off the
// screen, or uses a character the font lacks. Needs the local server (python3 -m http.server 8765) and Playwright.
// Usage: node tools/uiaudit.cjs [outdir]   (screenshots of anything flagged go to outdir; PORT picks the server's port)
// Each phone has its top inset (the iPhone 17 Pro and Pro Max: the Dynamic Island; iOS paints a fade below it): the
// header must sit below it (iq-m5-035, the user's layout A), and any text above it is flagged.
// On every screen a sample of its tooltips is opened too (the first, a middle and the last thing with a tip): each card
// on screen below the fade, every line in full, nothing overlapping (TIPS=0 skips them).
// Text that spills out of its box (the user, 31 Oct: "pick next stop" ran out of its READY box and nothing caught it):
// besides the 9-slice plates (draw.js nine), every solid filled box a chip, tag or button is drawn with (fillRect, 9 to
// 40 px tall) is noted, and a line whose middle sits in the last such box drawn under it must fit inside it.
const TEXT_VAL = t => ({small: -1, standard: 0, large: 1})[String(t).toLowerCase()] ?? +t;
const { chromium } = require('./police/fixedguild.cjs');
const OUT = process.argv[2] || '/tmp/uiaudit', ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;      // ONLY=a,b: just those states (and what they need before them)
// (the installed app, iq-m5-113, iq-m5-123: an iPhone 17 Pro added to the home screen with the old translucent status bar,
// whose window ends a status bar short of the screen on iOS 26 (WebKit bug 301108, the user's screenshots of 3 Nov): what
// is drawn past the window never shows, so the canvas must be the window's height and every button whole above its foot)
// (the phones the game is for, the user's standing rule of 11 Nov: the iPhone 16 Pro and newer, Pro and Pro Max sizes; the SE and the small Android dropped)
const PHONES = [['iPhone 17 Pro', 402, 874, 3, 62, 34], ['iPhone 16 Pro', 402, 874, 3, 62, 34], ['iPhone 16 Pro Max', 440, 956, 3, 62, 34], ['iPhone 17 Pro Max', 440, 956, 3, 62, 34], ['iPhone 17 Pro installed', 402, 874, 3, 62, 34, 63], ['iPhone 17 Pro app', 402, 874, 3, 0, 34, 62]];      // (iq-m5-136: added again since iq-m5-123's opaque status bar: the window starts under iOS's black bar, no inset, the game's own fade at its top)
const STATES = [
  ['hud', `q.hud.modal = null;`],
  ['hud+toast', `q.hud.modal = null; const it = q.run.heroes[1].gear.weapon; q.hud.toast = {drop: Object.assign({}, it, {rar: 'leg', name: 'Heart of Hollowmere'}), up: 120, who: 'Wren', t: 0};`],
  ['boss-gravecaller', `q.testRun({seed: 4242, site: 'palewatch', lts: ['gravecaller', 'sentinel', 'gravecaller']}); q.step(30); q.hud.modal = null; q.hud.toast = null; await stage('gravecaller');`],
  ['boss-warden', `q.testRun({seed: 4242, site: 'gallows'}); q.step(30); q.hud.modal = null; q.hud.toast = null; await stage('warden');`],      // (iq-m5-054: the Pale Watch's master is a bulwark now; Gallows Hill's a warden)
  ['boss-built-sheet', `q.testRun({seed: 4243, site: 'sexton'}); q.step(30); q.hud.modal = null; q.hud.toast = null; const f = await stage('sentinel'); q.hud.open({k: 'boss', id: f.id});`],
  ['boss-sheet', `const f = q.run.foes.find(f => f.kit); q.hud.open({k: 'boss', id: f.id}); q.hud.seen = new Set(['Bone Prison', 'Grave Rot', 'Bone shell', 'Feast', 'Bulwark']);`],
  ['hero-sheet', `q.hud.open({k: 'hero', id: q.run.heroes[q.run.heroes.length - 1].id}); q.hud.sel = 'trinket';`],
  ['hero-sheet-long', `const h = q.run.heroes[0]; h.gear.weapon = Object.assign({}, h.gear.weapon, {rar: 'anc', name: 'Kingsbane, Oath of the «G»', unique: 'kingsbane', affixes: [{st: 'critDmg', v: .5, greater: true}, {st: 'stagger', v: .3}, {st: 'leech', v: .05}, {st: 'pierce', v: .2}]}); q.hud.open({k: 'hero', id: h.id}); q.hud.sel = 'weapon';`],
  // the path beside the calling (iq-m5-315): a hero past level 10 with a path, the Company's pack on the dungeon's hero page (a dozen pieces: one row and its +N)
  ['hero-sheet-path', `const G = q.guild, SB = await import('/src/sim/subclasses.js'), P = await import('/src/sim/pack.js'), h = q.run.heroes[0], gh = G.heroes[h.name], K = P.fixPack(G); window.__pathWas = window.__pathWas || {pack: K.items.slice(), h: q.run.heroes.map(r => [r.name, r.lv, r.sub, (G.heroes[r.name] || {}).lv, (G.heroes[r.name] || {}).sub])};
    for (const r of q.run.heroes){ const s = (SB.SUBS_OF[r.cls] || [])[1]; if (!s) continue; r.lv = Math.max(r.lv || 1, 11); r.sub = s; const gg = G.heroes[r.name]; if (gg){ gg.lv = Math.max(gg.lv || 1, 11); gg.sub = s; } }
    const pcs = q.run.heroes.flatMap(r => Object.values(r.gear).filter(Boolean)); K.items = []; for (let i = 0; i < 12; i++) K.items.push(Object.assign({}, pcs[i % pcs.length])); q.hud.open({k: 'hero', id: h.id});`],
  ['hero-sheet-path-back', `const G = q.guild, P = await import('/src/sim/pack.js'), W = window.__pathWas; if (W){ P.fixPack(G).items = W.pack; for (const [n, lv, sb, glv, gsb] of W.h){ const r = q.run.heroes.find(z => z.name === n), gg = G.heroes[n]; if (r){ r.lv = lv; r.sub = sb; } if (gg){ gg.lv = glv; if (gsb) gg.sub = gsb; else delete gg.sub; } } } window.__pathWas = null; q.hud.open({k: 'hero', id: q.run.heroes[1].id});`],
  ['item', `const it = q.run.heroes[0].gear.weapon; q.hud.open({k: 'item', it});`],
  ['supply', `q.hud.open({k: 'supply', key: 'bandage'});`],
  ['supply-used', `const r = q.run; window.__ilog0 = [r.ilog, r.supplies.pot_hp]; r.ilog = Object.assign({}, r.ilog || {}, {pot_hp: {n: 3, healed: 1240, who: ['Brann', 'Wren']}}); r.supplies.pot_hp = 1; q.hud.open({k: 'supply', key: 'pot_hp'});`],      // what a thing did this contract, running low (iq-m5-333)
  ['supply-bread', `const r = q.run; r.ilog = Object.assign({}, r.ilog || {}, {bread: {n: 6, hungry: 2}}); q.hud.open({k: 'supply', key: 'bread'});`],
  // the kit refreshed (iq-m5-334t): the belt with a key held on its floor, rope and antidotes, and their cards
  ['belt-kit', `const r = q.run; window.__kit0 = [r.ilog, Object.assign({}, r.supplies), r.keyHeld]; r.supplies.rope = 1; r.supplies.antidote = 3; r.supplies.key = 1; r.keyHeld = true; r.ilog = Object.assign({}, r.ilog || {}, {rope: {n: 1, slips: 1}, antidote: {n: 2, who: ['Wren', 'Brynja']}, key: {n: 1, left: 1}}); q.hud.modal = null;`],
  ['supply-rope', `q.hud.open({k: 'supply', key: 'rope'});`],
  ['supply-antidote', `q.hud.open({k: 'supply', key: 'antidote'});`],
  ['supply-key', `q.hud.open({k: 'supply', key: 'key'});`],
  ['belt-kit-back', `const r = q.run, W = window.__kit0; if (W){ r.ilog = W[0]; Object.assign(r.supplies, W[1]); r.keyHeld = W[2]; } window.__kit0 = null; q.hud.modal = null;`],
  ['supply-back', `const r = q.run; if (window.__ilog0){ r.ilog = window.__ilog0[0]; r.supplies.pot_hp = window.__ilog0[1]; } window.__ilog0 = null; q.hud.modal = null;`],
  ['contract', `q.hud.open({k: 'contract'});`],
  ['log', `q.hud.open({k: 'log'});`],
  ['map', `q.hud.open({k: 'map'});`],
  // the lair door's card (GO IN / FALL BACK), the rules ledger's gap held by eye till iq-m5-192: drawn over the dungeon with the Steward's call
  // a skill's name and the numbers of its blows on one foe at once (iq-m5-324a, the user: drawn over each other, neither readable)
  ['floats', `q.hud.modal = null; const r = q.run, V = q.view, f = (r.foes.find(z => z.alive) || r.heroes[0]); V.nums.push({id: f.id, foe: !!r.foes.includes(f), x: f.x, y: f.y, t: .2, n: 'GREAT CLEAVE', skill: true, dx: 0, dy: 12, follow: true, life: 9}, {id: f.id, foe: !!r.foes.includes(f), x: f.x, y: f.y, t: .2, n: 128, dmg: true, dx: 0, dy: 12, follow: true, life: 9, crit: true}, {id: f.id, foe: !!r.foes.includes(f), x: f.x, y: f.y, t: .2, n: 64, dmg: true, dx: 0, dy: 10, follow: true, life: 9}); await new Promise(z => setTimeout(z, 200));`],
  // (412, the user 19 Dec: "text bubble sitting weirdly above", four bubbles stacked in a tower over a fight's skill names)
  // four heroes bunched in a fight, each saying a line at once and each casting: every bubble's tail on its own speaker's
  // head, and no two of the bubbles, the skill names and the name tags drawn over each other (the "speech:" lines)
  ['fight-talk', `q.hud.modal = null; q.hud.toast = null; const r = q.run, V = q.view, H = r.heroes.filter(h => !h.downed).slice(0, 4), h0 = H[0]; window.__ftWas = {f: r.inFight, b: r.bubbles, p: H.map(h => [h.x, h.y, h.px, h.py])};
    H.forEach((h, i) => { h.x = h.px = h0.x + (i % 2)*.8; h.y = h.py = h0.y + (i >> 1)*.8; }); r.inFight = true;
    r.bubbles = H.map((h, i) => ({id: h.id, text: ['Got the gap.', 'Hold the line, all of you!', 'Mind the left flank!', 'They are breaking.'][i], t: 4}));
    H.forEach((h, i) => V.nums.push({id: h.id, x: h.x, y: h.y, t: .2, n: ['MIRA STOOPS', 'PATIENT HUNTER', 'DOUBLE SHOT', 'IGNITE'][i], skill: true, dx: 0, dy: 12, follow: true, life: 9})); await new Promise(z => setTimeout(z, 1100));`],
  ['fight-talk-done', `const r = q.run, W = window.__ftWas; if (W){ r.inFight = W.f; r.bubbles = W.b || []; r.heroes.filter(h => !h.downed).slice(0, 4).forEach((h, i) => { const P = W.p[i]; if (P){ h.x = P[0]; h.y = P[1]; h.px = P[2]; h.py = P[3]; } }); } window.__ftWas = null; q.view.nums = []; q.hud.modal = null;`],
  ['lair-door', `q.hud.modal = null; q.hud.banner = null; q.hud.toast = null; const r = q.run; r.state = 'run'; r.bossName = r.bossName || 'The Bone Warden'; r.door = {t: 8, call: {word: 'grim', back: true}, odds: .41}; r.doorPick = null; r.doorAt = null; q.hud.doorAsk = null; window.__rn0 = q.guild.realm.renown; q.guild.realm.renown = 1234567;      /* (what a loss costs, its number there: 430) */ await new Promise(z => setTimeout(z, 300));`],
  ['lair-door-ask', `q.hud.modal = null; q.hud.banner = null; q.hud.toast = null; const r = q.run; r.state = 'run'; r.bossName = r.bossName || 'The Bone Warden'; r.door = {t: 8, call: {word: 'grim', back: true}, odds: .41}; r.doorPick = null; r.doorAt = null; q.hud.doorAsk = 'back'; await new Promise(z => setTimeout(z, 300));`],      // (the confirmation a press asks first, iq-m5-330c)
  ['guild', `if (window.__rn0 != null){ q.guild.realm.renown = window.__rn0; window.__rn0 = null; } if (q.run) q.run.door = null; q.hud.open({k: 'guild'}); q.guild.charter.edicts = ['servants', 'cleric', 'potions']; q.hud.edictInfo = 'Clear servants first: Kill a boss\\'s summoned servants before the boss.';`],
  ['guild-group', `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'guildgroup', grp: 'run', prev: q.hud.modal});`],      // a group of the Guild screen's tiles (iq-m5-334p)
  ['guild-group-help', `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'guildgroup', grp: 'help', prev: q.hud.modal});`],
  ['guild-group-guilds', `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'guildgroup', grp: 'guilds', prev: q.hud.modal});`],      // (the menu tree pass, 15 Dec: every group of the Guild screen audited)
  ['guild-group-world', `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'guildgroup', grp: 'world', prev: q.hud.modal});`],
  ['roster', `q.hud.open({k: 'roster'});`],
  ['hall', `const G = q.guild; G.gold = 9000; G.materials = {scrap: 40, dust: 20, essence: 4, ember: 1}; G.rooms = {barracks: 1, tavern: 2, vault: 1}; if (!G.project){ const m = await import('/src/sim/hall.js'); m.startProject(G, 'infirmary', {materials: true}); G.project.objectives[0].accepted = true; } q.hud.open({k: 'build', back: 'hallmap'});`],
  ['room', `q.hud.open({k: 'room', id: 'archive'});`],
  ['hall-queued', `const G = q.guild, S = await import('/src/sim/steward.js'); G.hallQueue = []; for (const r of ['chapel', 'forge', 'chapel', 'yard', 'archive', 'trophy']) S.queueRoom(G, r); q.hud.open({k: 'build', back: 'hallmap'});`],      // (the player's build queue, iq-m5-144; the HALL tab's BUILD since iq-m5-176)
  ['buildq', `q.hud.open({k: 'buildq'});`],
  ['build-idle', `const G = q.guild; G.project = null; G.gold = 26000; G.realm.rank = 'C'; G.rooms = Object.assign({}, G.rooms, {barracks: 5, forge: 5, tavern: 2, maproom: 1, bunkhouse: 1}); q.hud.buildTopOpen = true; q.hud.open({k: 'build', back: 'hallmap'});`],      // BUILD in the shared pattern, rooms at their top shown (iq-m5-334w)
  ['buildq-empty', `q.guild.hallQueue = []; q.hud.open({k: 'buildq', prev: {k: 'build', back: 'hallmap'}});`],
  ['lodgings', `q.hud.open({k: 'lodgings'});`],      // the beds and the lodgings (iq-m5-163)
  ['room-lodging', `q.hud.open({k: 'room', id: 'bunkhouse'});`],
  ['lodgings-built', `const G = q.guild; window.__lodgeWas = JSON.stringify({rank: G.realm.rank, rooms: G.rooms, perks: G.perks}); G.realm.rank = 'A'; Object.assign(G.rooms, {barracks: 5, bunkhouse: 3, captains: 2, longbarracks: 1, keep: 2}); G.perks.barracks = 2; for (let k = 0; k < 30; k++) G.heroes['Lodger ' + k] = {cls: 'knight', lv: 20, traits: ['brave', 'strong'], acumen: .6, xp: 0, perks: [], gear: {}, mood: 0, duty: k % 3 ? 'party' : 'train'}; q.hud.open({k: 'lodgings'});`],
  ['room-keep', `q.hud.open({k: 'room', id: 'keep'});`],
  ['muster', `const G = q.guild, SQ = await import('/src/sim/squads.js'); window.__musterWas = JSON.stringify(G.squads || {}); SQ.squadsHour(G, {}); const L = G.squads.list; if (L[1]) L[1].order = 'guard'; if (L[2]){ L[2].resting = true; L[2].purse = 12; } if (L[0]) L[0].purse = 2480; q.hud.open({k: 'muster', prev: {k: 'roster'}});`],      // the Muster board (iq-m5-173)
  ['bonds', `const G = q.guild, N = Object.keys(G.heroes), key = (a, b) => [a, b].sort().join('|'); window.__bonds0 = JSON.stringify(G.bonds || {}); G.bonds = G.bonds || {}; if (N[1]) G.bonds[key(N[0], N[1])] = .72; if (N[2]) G.bonds[key(N[0], N[2])] = .33; if (N[3]) G.bonds[key(N[1], N[3])] = -.4; q.hud.open({k: 'bonds', prev: {k: 'roster'}});`],
  ['bonds-hero', `const N = Object.keys(q.guild.heroes); q.hud.open({k: 'bonds', hero: N[0], prev: {k: 'ghero', name: N[0], _title: N[0].toUpperCase(), prev: {k: 'roster'}}});`],
  ['bonds-pick', `q.hud.open({k: 'bonds', pop: 'pick', prev: {k: 'roster'}});`],
  ['bonds-none', `const G = q.guild; G.bonds = {}; q.hud.open({k: 'bonds', prev: {k: 'roster'}});`],
  ['bonds-back', `const G = q.guild; if (window.__bonds0) G.bonds = JSON.parse(window.__bonds0); window.__bonds0 = null; q.hud.open({k: 'roster'});`],
  ['muster-squad', `const L = q.guild.squads.list; q.hud.open({k: 'squad', id: L.length ? L[0].id : -1, prev: {k: 'muster', prev: {k: 'roster'}}});`],      // a squad's card (iq-m5-334r)
  ['squad-map', `const L = q.guild.squads.list; q.hud.open({k: 'squad', id: L.length ? L[0].id : -1, who: L.length ? L[0].members[0] : null, back: 'realm'});`],      // a squad tapped on the realm map
  ['muster-move', `const L = q.guild.squads.list; q.hud.open({k: 'squad', id: L.length ? L[0].id : -1, mv: L.length ? L[0].members[0] : null, prev: {k: 'muster', prev: {k: 'roster'}}});`],
  ['muster-seat', `const L = q.guild.squads.list; q.hud.open({k: 'squad', id: L.length ? L[0].id : -1, seat: true, sp: 'all', prev: {k: 'muster', prev: {k: 'roster'}}});`],      // a squad's open seat, everyone with those refused last, and its captain (433, view/mustersheet.js)
  ['squad-hero', `const L = q.guild.squads.list; q.hud.open({k: 'ghero', name: L.length ? L[0].members[0] : Object.keys(q.guild.heroes)[0], prev: {k: 'squad', id: L.length ? L[0].id : -1, prev: {k: 'muster', prev: {k: 'roster'}}}});`],      // a hero's page from their squad's card: the arrows say whose (433)
  ['muster-captain', `const L = q.guild.squads.list; q.hud.open({k: 'squad', id: L.length ? L[0].id : -1, cap: L.length ? L[0].id : null, prev: {k: 'muster', prev: {k: 'roster'}}});`],
  ['roster-ready', `q.hud.open({k: 'roster', rf: 'ready'});`],      // HEROES' chips (iq-m5-334r)
  ['roster-hurt', `q.hud.open({k: 'roster', rf: 'hurt'});`],
  ['muster-pick', `const L = q.guild.squads.list; q.hud.open({k: 'muster', prev: {k: 'roster'}, pop: L.length ? L[0].id : null});`],
  ['charter-squads', `q.hud.open({k: 'charter'});`],
  ['lodgings-back', `const G = q.guild, W = JSON.parse(window.__lodgeWas || 'null'); for (const n of Object.keys(G.heroes)) if (n.startsWith('Lodger ')) delete G.heroes[n]; if (window.__musterWas) G.squads = JSON.parse(window.__musterWas); if (W){ G.realm.rank = W.rank; G.rooms = W.rooms; G.perks = W.perks; } q.hud.open({k: 'guild', tab: 'hall'});`],
  ['room-queued', `q.hud.open({k: 'room', id: 'chapel'});`],
  ['recruits', `const G = q.guild; G.recruits = [{name: 'Thessaly', cls: 'mage', traits: ['superstitious', 'glory'], acumen: .66, lv: 88, fee: 1246}, {name: 'Kestrel', cls: 'ranger', traits: ['cautious', 'strong'], acumen: .51, lv: 72, fee: 1047}, {name: 'Hilde', cls: 'cleric', traits: ['pious', 'grumpy'], acumen: .6, lv: 80, fee: 1160}]; q.hud.open({k: 'recruits'});`],
  ['roster-full', `const G = q.guild; G.heroes.Kestrel = {cls: 'ranger', traits: ['cautious', 'strong'], acumen: .51, lv: 72, gear: {}, duty: 'train', mood: 0}; G.heroes.Thessaly = {cls: 'mage', traits: ['superstitious', 'glory'], acumen: .66, lv: 88, gear: {}, duty: 'build', mood: -.3, injuredUntil: G.clock + 2000}; q.hud.open({k: 'roster'});`],
  ['hallmap', `q.hud.open({k: 'hallmap'}); q.hall.cam = null; await new Promise(r => setTimeout(r, 2500));`],
  ['hallmap-pan', `q.hall.pan(-120, 60); await new Promise(r => setTimeout(r, 600));`],
  ['hallmap-hero', `q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 1500)); const w = [...q.hall.walkers.values()].find(z => String(z.id).startsWith('h_') && q.guild.heroes[z.name]); if (w){ q.hall.cam = [w.x, w.y]; q.hud.peek = {name: w.name}; } await new Promise(r => setTimeout(r, 800));`],      // a hero tapped in the hall: their card (iq-m5-424)
  ['hallmap-npc', `q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 1500)); const H = q.hall, w = [...H.walkers.values()].filter(w => w.staff && !w.upstairs).sort((a, b) => (H.doingOf(b).length) - (H.doingOf(a).length)).find(w => { const I = H.personInfo(w.id, q.guild); return I && I.worth; }); if (w){ H.cam = [w.x, w.y]; q.hud.onNpc(w.id); } await new Promise(r => setTimeout(r, 800));`],      // someone of the Quarter tapped: their card, their day in its words (iq-m5-168)
  ['hallmap-trophy', `const g = q.guild, R = await import('/src/sim/realm.js'); g.rooms.trophy = Math.max(2, g.rooms.trophy || 0); g.trophies = g.trophies || []; if (g.trophies.length < 4) for (const s of R.SITES.slice(0, 6)) g.trophies.push({site: s.id, name: 'The head of the master of ' + s.name + ', felled at the end of its longest floor', grade: s.grade, day: 3, look: 'gravecaller'}); q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 1500)); const L = q.hall.L, rm = L.rooms.trophy; q.hall.cam = [rm.x + rm.w/2, rm.y + 1]; const T = q.hall.trophySpots().find(t => t.key); q.hud.npc = null; q.hud.follow = null; if (T) q.hud.trophy = T.key; await new Promise(r => setTimeout(r, 800));`],      // a trophy tapped: its story (iq-m5-311)
  ['hallmap-room', `q.hud.npc = null; q.hud.open({k: 'room', id: 'tavern', back: 'hallmap'});`],
  ['ladder-note', `const L = await import('/src/sim/ladder.js'); L.fixLadder(q.guild); q.guild.realm.ladder.notes = [{grade: 6, items: L.ladderAt(6).map(x => ({name: x.name, what: x.what}))}]; q.hud.open({k: 'hallmap'}); q.hall.cam = null; await new Promise(r => setTimeout(r, 1500));`],      // the what's-new note (iq-m5-077)
  ['curios', `if (q.guild.realm.ladder) q.guild.realm.ladder.notes = []; q.hud.open({k: 'curios', back: 'hallmap'});`],
  ['collections', `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'collections', prev: q.hud.modal});`],      // the five books and the boons together (iq-m5-191)
  ['deeds', `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'collections', prev: q.hud.modal}); const D = await import('/src/sim/deeds.js'); D.checkDeeds(q.guild); q.hud.open({k: 'deeds', prev: q.hud.modal});`],
  ['annals', `const R = await import('/src/sim/realm.js'); q.guild.realm.annals = {cur: null, pages: [{n: 0, from: 1, to: 28, title: 'The years before', recon: true, pics: {heroes: ['Brann', 'Wren', 'Odrin'], site: null}, lines: ['These pages were begun late. What came before is set down here from the guild\\'s records, as best they tell it.', 'Brann, Wren, Odrin and Brynja founded «G» among the ruins of the old seat.', 'By the time these pages were begun «G» stood at rank F.']}, {n: 1, from: 29, to: 56, title: 'Seedtide, Year 1137', pics: {heroes: ['Brann', 'Wren', 'Brynja'], site: R.SITES[3].id}, lines: ['The Company\\'s road ran by Hob\\'s Hollow, Greywater, Gorsedown Quarry, Greywater Catacombs and further afield. It took on contract after contract.', 'Masters fell at the Weeping Barrow and Saint Wendel\\'s Court.', 'Grakka the Hero-Breaker and other named foes of the guild were slain at last.', 'The Ash Anvil and the Grey Pact of the Northern Marches raided the hall and were all beaten off.', 'Brann, Wren and Odrin were carried out gravely wounded, and carry the scars still.', 'Of them all, Wren came on furthest, to level 18.', 'The forge, the training yard and the armoury were built up.', 'The Book of Deeds filled a little more: a master of Grade III slain, among others.', 'Of the other guilds: Copper Rose cleared Low Kings\\' Rest (Grade IV).', 'The coffers ended the month fuller than they began it; most of the gold came from contracts.']}]}; q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'collections', prev: q.hud.modal}); q.hud.open({k: 'annals', prev: q.hud.modal});`],      // the Guild's Annals, newest first (iq-m5-266)
  ['annals-recon', `q.hud.modal.pg = {annals: 1};`],
  // raiding rival halls (iq-m5-276): RAIDS' three tabs and the planning, the War Record, a raid on another guild's own hall
  ['raids-targets', `const G = q.guild, Wb = await import('/src/sim/warband.js'); G.realm.rank = 'C'; G.realm.seatAsk = null; const W = Wb.fixWar(G), T = Wb.raidTargets(G); for (const e of T.slice(0, 2)) W.scouts[e.q.id] = {sent: G.clock - 3000, at: G.clock - 1, by: 'you', ready: false}; q.advance(75); q.hud.modal = null; q.hud.open({k: 'raids', tab: 'targets'});`],
  ['raids-plan', `const G = q.guild, W = G.realm.war, id = +Object.keys(W.scouts)[0]; q.hud.open({k: 'raids', tab: 'targets', plan: id});`],
  ['raids-chest', `q.hud.open({k: 'raids', tab: 'chest'});`],
  ['raids-chest-full', `const G = q.guild, C = await import('/src/sim/warchest.js'), Rl = await import('/src/sim/relics.js'); G.gold = Math.max(G.gold, 2000000); C.takeInsurance(G); C.fillChest(G, C.bandFor(G).cost); C.hireSellswords(G); const q0 = G.realm.rivals.list.filter(z => z.alive).sort((a, b) => b.name.length - a.name.length)[0], id = Object.keys(Rl.RELICS).sort((a, b) => Rl.RELICS[b][0].length - Rl.RELICS[a][0].length)[0]; q0.relics = (q0.relics || []).concat([id]); G.realm.raids.log.push({by: q0.name, won: false, relic: id, gold: 0, day: 3, at: 1, items: []}); G.realm.raids.plan = {by: q0.id, name: q0.name, cols: q0.banner.cols, at: G.clock + 1800, seen: G.clock - 1, tries: 0, ahead: 1}; q.hud.open({k: 'raids', tab: 'chest'});`],
  ['raids-plan-sell', `const G = q.guild, W = G.realm.war, id = +Object.keys(W.scouts)[0]; G.realm.raids.plan = null; q.hud.open({k: 'raids', tab: 'targets', plan: id});`],
  ['raids-record', `const G = q.guild, Wb = await import('/src/sim/warband.js'); const W = Wb.fixWar(G); const q0 = G.realm.rivals.list.find(z => z.alive); W.log.push({day: 3, at: 1, by: q0.id, name: q0.name, ours: true, won: true, gold: 1234567, items: ['a', 'b', 'c'], relic: null, renown: 420, fell: []}); W.banners.push({by: q0.id, name: q0.name, cols: q0.banner.cols, charge: q0.banner.charge, day: 3}); Wb.noteRecord(G, {kind: 'raid', id: q0.id, name: q0.name, won: true, gold: 1234567, items: 3, back: true}); Wb.noteRecord(G, {kind: 'truce', id: q0.id, name: q0.name}); Wb.noteRecord(G, {kind: 'onus', id: q0.id, name: q0.name, held: false}); q.hud.open({k: 'raids', tab: 'record'});`],
  // guilds together (iq-m5-291): ALLIES, the waiting room, the pact and call cards; long names, a full guild
  ['allies-pacts', `const G = q.guild, TG = await import('/src/sim/together.js'), RE = await import('/src/sim/realm.js'); G.realm.rank = 'C'; G.realm.seatAsk = null; const T = TG.fixTogether(G); T.pacts = []; T.offer = null; T.calls = [];
    const L = G.realm.rivals.list.filter(z => z.alive && !z.cult && z.heroes.length >= 3).slice(0, 3); for (const z of L.slice(0, 2)){ z.stand = 40; T.offer = {id: z.id, name: z.name, at: G.clock, until: G.clock + 2*RE.DAY}; TG.answerPact(G, true); }
    T.pacts[1].warm = 18; T.pacts[1].cool = true; L[2].stand = 45; T.offer = {id: L[2].id, name: L[2].name, at: G.clock, until: G.clock + 30*RE.HOUR};
    T.calls.push({n: 900, k: 'caravan', id: L[0].id, name: L[0].name, from: 'town', to: 'millbrook', hours: 14, at: G.clock, until: G.clock + 20*RE.HOUR, answer: null}); q.hud.open({k: 'allies'});`],
  ['allies-offer-card', `q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600));`],
  ['allies-call-card', `const G = q.guild; G.realm.together.offer = null; q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600));`],
  ['allies-call-hold', `const G = q.guild, T = G.realm.together, RE = await import('/src/sim/realm.js'); T.calls = [{n: 901, k: 'hold', id: T.pacts[0].id, name: T.pacts[0].name, place: 'town', hours: 6, day: 9, at: G.clock, until: G.clock + 20*RE.HOUR, answer: null}]; q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600));`],
  ['allies-coalition', `const G = q.guild; G.realm.rank = 'A'; G.realm.together.calls = []; const N = G.realm.rivals.list.filter(z => z.alive && !z.cult && !G.realm.together.pacts.some(p => p.id === z.id)); N[0].stand = -80; N[1].stand = -75; G.realm.together.coal = {id: N[0].id, name: N[0].name, wins: 1, since: 3}; q.hud.open({k: 'allies', tab: 'coalition'});`],
  ['allies-record', `const G = q.guild, T = G.realm.together; const nm = T.pacts[0].name; for (const w of ['Held Greywater against the Ashen Cult beside the «G».', 'Cleared The Sunken Crypt of the Old Kings beside the «G», the haul shared by heads.', 'Helped the «G» hold its hall against raiders.']) T.log.push({day: 7, k: 'shared', id: T.pacts[0].id, name: nm, what: w}); T.log.push({day: 8, k: 'lapsed', id: T.pacts[0].id, name: nm, what: 'Their call (a caravan to escort together) went unanswered.'}); q.hud.open({k: 'allies', tab: 'record'});`],
  ['waitroom-list', `const G = q.guild, TG = await import('/src/sim/together.js'), RE = await import('/src/sim/realm.js'), BE = await import('/src/sim/beasts.js'); G.realm.rank = 'C'; const T = TG.fixTogether(G), B = BE.fixBeasts(G);
    const r0 = G.realm.rivals.list.find(z => z.alive && !z.cult && z.heroes.length >= 4), s = RE.SITES.find(z => z.grade === 3 && !z.dyn);
    B.list = B.list.filter(b => b.id !== 991); B.list.push({id: 991, kind: 'mirecoil', tier: 'lesser', born: 1, region: 'gloamfen', since: 1, stay: 14, next: 9, phase: 'roam', near: 'reedmarsh', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], learned: 1, answer: 'shot', remember: 0, tries: 1, passed: true, offered: 0, claim: 950});
    T.room = [{n: 950, k: 'hunt', host: r0.id, name: r0.name, col: r0.banner.cols[0], beast: 991, kind: 'mirecoil', at: 'reedmarsh', sets: G.clock + 30*RE.HOUR, grade: 4, lv: 36, heroes: TG.allyParty(G, r0, 4), ours: {company: false, squads: [], sent: []}},
      {n: 951, k: 'joint', host: r0.id, name: r0.name, col: r0.banner.cols[0], site: s.id, at: s.id, sets: G.clock + 22*RE.HOUR, grade: s.grade, lv: s.level, heroes: TG.allyParty(G, r0, 4), ours: {company: false, squads: [], sent: []}}]; q.hud.open({k: 'waitroom', tab: 'calls', pop: {k: 'call', key: 'room:950'}});`],
  ['waitroom-field', `const G = q.guild, RE = await import('/src/sim/realm.js'), TG = await import('/src/sim/together.js'), L = TG.fixTogether(G).room.find(z => z.n === 950); const N = Object.keys(G.heroes).slice(0, 4);
    if (L){ L.ours.squads = [{id: 9001, name: 'Fallow\\'s Lance', names: N, way: 'from the road home from the Barrow of Hob\\'s Hollow, turned at the ford', arrive: G.clock + 7*RE.HOUR}, {id: 9002, name: 'The Grey Vanguard', names: N.slice(0, 3), way: 'with the Company from Reedmarsh', arrive: G.clock + 2*RE.HOUR}]; }
    q.hud.open({k: 'waitroom', tab: 'calls', pop: {k: 'call', key: 'room:950'}});`],      // a squad sent from the field and one with the Company, each with its way (iq-m5-332)
  ['waitroom-field-done', `const G = q.guild, TG = await import('/src/sim/together.js'), L = TG.fixTogether(G).room.find(z => z.n === 950); if (L) L.ours.squads = []; q.hud.open({k: 'waitroom', tab: 'calls', pop: {k: 'call', key: 'room:950'}});`],
  ['waitroom-calls', `const G = q.guild, TG = await import('/src/sim/together.js'), RE = await import('/src/sim/realm.js'); const T = TG.fixTogether(G), r1 = G.realm.rivals.list.find(z => z.alive && !z.cult && z.heroes.length >= 3 && z.id !== (T.room[0] || {}).host) || G.realm.rivals.list[0];
    T.calls = [{n: 990, k: 'hold', id: r1.id, name: r1.name, place: 'reedmarsh', hours: 9, day: 99, at: G.clock, until: G.clock + 20*RE.HOUR, answer: null, open: true}]; q.hud.open({k: 'waitroom', tab: 'calls'});`],      // every call in one place (iq-m5-337a)
  ['waitroom-callcard', `q.hud.open({k: 'waitroom', tab: 'calls', pop: {k: 'call', key: 'call:990'}});`],
  ['waitroom-callcard-hunt', `const G = q.guild, TG = await import('/src/sim/together.js'); TG.fixTogether(G).calls = []; q.hud.open({k: 'waitroom', tab: 'calls', pop: {k: 'call', key: 'room:950'}});`],
  ['waitroom-host', `q.hud.open({k: 'waitroom', tab: 'host'});`],
  ['finder-waitroom', `q.hud.open({k: 'finder'});`],
  ['war-record', `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'raids', tab: 'record', prev: q.hud.modal});`],      // the one record of raids: RAIDS › RECORD (the War Record's book folded in, the menu merges of 15 Dec)
  ['tomes', `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'collections', prev: q.hud.modal}); q.hud.open({k: 'tomes', prev: q.hud.modal});`],      // TOMES AND DEEDS (iq-m5-312)
  ['tomes-full', `const G = q.guild, S = await import('/src/sim/skills.js'), N = Object.keys(G.heroes), d = Math.floor((G.clock || 0)/1800) + 1; window.__tomesWas = window.__tomesWas || JSON.stringify({heroes: G.heroes, tomes: G.tomes || null, log: G.tomeLog || null});
    const M = c => Object.keys(S.RARE[c]).filter(id => S.RARE[c][id][1] === 'M'); N.forEach((n, i) => { const h = G.heroes[n]; h.rare = Object.assign({}, h.rare, {deeds: Object.assign({}, (h.rare || {}).deeds, {named: d, deathmark: Math.max(1, d - 3)})}); if (i === 0){ h.lv = Math.max(h.lv || 1, 82); h.rare.rite = d; h.rare.tomes = {[M(h.cls)[0]]: 3}; } });
    G.tomes = (G.tomes || []).concat(['knight', 'warlock', 'bard', 'mage'].map(c => ({id: M(c)[2], day: d, from: 'the Sunken Halls under the Frostspine Monastery'})));
    G.tomeLog = (G.tomeLog || []).concat([{id: M(G.heroes[N[0]].cls)[0], day: Math.max(1, d - 9), from: 'the Ashen Court of the Hollow King', who: N[0], read: d, rank: 3}]);
    q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'collections', prev: q.hud.modal}); q.hud.open({k: 'tomes', prev: q.hud.modal});`],
  ['tomes-full-p2', `q.hud.modal.pg = Object.assign({}, q.hud.modal.pg, {tomes: 1});`],
  ['tomes-back', `const G = q.guild; if (window.__tomesWas){ const W = JSON.parse(window.__tomesWas); G.heroes = W.heroes; if (W.tomes) G.tomes = W.tomes; else delete G.tomes; if (W.log) G.tomeLog = W.log; else delete G.tomeLog; window.__tomesWas = null; } q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'collections', prev: q.hud.modal});`],
  ['rival-hall', `const G = q.guild, Wb = await import('/src/sim/warband.js'), W = Wb.fixWar(G), z = G.realm.rivals.list.find(r => r.alive && r.heroes.length >= 4); W.replays.push({at: 990000, day: 1, name: z.name, cols: z.banner.cols, won: false, inputs: Wb.raidInputs(G, z, {names: Object.keys(G.heroes).slice(0, 4)}, 990000)}); q.hud.modal = null; q.hud.onWatchWar(990000, false); await new Promise(r => setTimeout(r, 1500));`],
  ['rival-hall-out', `q.hud.modal = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 300));`],
  ['charter-presets', `q.hud.modal = null; const P = await import('/src/sim/presets.js'); P.applyPreset(q.guild, 'careful'); q.hud.open({k: 'charter', prev: {k: 'guild'}});`],      // Charter presets (iq-m5-266)
  ['charter-own', `q.guild.charter.temperament = 'Bold'; q.hud.open({k: 'charter', prev: {k: 'guild'}});`],
  ['fame', `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'collections', prev: q.hud.modal}); q.hud.open({k: 'fame', prev: q.hud.modal});`],      // the cabinet of curiosities (its words clear of the X)
  ['hallmap-note', `q.hud.open({k: 'hallmap'}); q.hud.note = {text: 'The Steward will work towards it.', t: 0};`],
  ['run-hero-card', `q.hud.modal = null; q.hud.toast = null; await new Promise(r => setTimeout(r, 400)); const h = q.run && q.run.heroes.find(h => q.guild.heroes[h.name]); if (h) q.hud.peek = {name: h.name}; await new Promise(r => setTimeout(r, 400));`],      // a hero tapped in a dungeon (iq-m5-424)
  ['hero-note', `q.hud.open({k: 'hero', id: q.run.heroes[1].id}); q.hud.note = {text: 'Vigilant: better at spotting traps and hidden things.', t: 0};`],
  ['stash', `const G = q.guild; q.hud.open({k: 'stash', page: 0}); q.hud.sel = G.stash.slice().sort((a, b) => (b.affixes || []).length - (a.affixes || []).length)[0]?.uid;`],
  ['stash-p2', `q.hud.open({k: 'stash', page: 1}); q.hud.sel = null;`],
  ['realm', `q.hud.open({k: 'realm'}); q.realm.cam = null; await new Promise(r => setTimeout(r, 900));`],
  // a new guild's welcome card (iq-m5-132), on the map and in the hall
  ['welcome', `q.guild.realm.welcomed = false; const c0 = q.guild.contracts; q.guild.contracts = 0; q.hud.open({k: 'realm'}); q.realm.cam = null; await new Promise(r => setTimeout(r, 2400))      /* (iq-m5-275: the map settled under the card; 0.9 s caught a label still moving on a loaded machine) */; q.guild._c0 = c0;`],
  ['welcome-hall', `q.hud.open({k: 'hallmap'}); q.hall.cam = null; await new Promise(r => setTimeout(r, 1500));`],
  ['welcome-done', `q.guild.realm.welcomed = true; q.guild.contracts = q.guild._c0; delete q.guild._c0; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 300));`],
  ['realm-zoom1', `q.realm.setZoom(1); await new Promise(r => setTimeout(r, 600));`],
  ['realm-north', `q.realm.setZoom(2); q.realm.cam = [300, 380]; q.realm.follow = false; await new Promise(r => setTimeout(r, 600));`],
  // the great cities on the map: their names against the regions' (the user, 30 Oct: "HIGHMOOR EARTLAND")
  ['realm-highmoor', `q.hud.open({k: 'realm'}); q.realm.setZoom(1); q.realm.cam = [2100, 1850]; q.realm.follow = false; await new Promise(r => setTimeout(r, 1800));`],
  ['realm-highmoor2', `q.realm.setZoom(2); q.realm.cam = [2100, 1850]; q.realm.follow = false; await new Promise(r => setTimeout(r, 1200));`],
  ['realm-saltmere', `q.realm.setZoom(1); q.realm.cam = [3650, 2250]; q.realm.follow = false; await new Promise(r => setTimeout(r, 1800));`],
  ['realm-cinderhold', `q.realm.setZoom(1); q.realm.cam = [2300, 700]; q.realm.follow = false; await new Promise(r => setTimeout(r, 1800));`],
  ['site', `q.hud.open({k: 'site', id: 'thornfield', back: 'realm'});`],
  ['site-charted', `q.hud.open({k: 'site', id: 'sexton', back: 'realm'}); const st = q.guild.realm.sites.sexton; st.clears = 3; st.visits = 4; st.last = 2; st.grown = 2; st.quietUntil = q.guild.clock + 3000;`],
  ['site-iflost', `const R = q.guild.realm, r0 = R.renown; R.renown = 1234567; q.hud.open({k: 'site', id: 'ashencourt', back: 'realm'}); await new Promise(z => setTimeout(z, 300)); setTimeout(() => { R.renown = r0; }, 2500);`],      // (IF LOST with its numbers, 430)
  ['site-rumour', `q.hud.open({k: 'site', id: 'catacombs', back: 'realm'}); q.guild.realm.sites.catacombs.state = 'rumour';`],
  ['feed', `const F = q.guild.realm.feed; for (let i = 0; i < 30; i++) F.push({day: 3 + i, text: i % 3 ? 'Brann, Wren, Odrin and Brynja set out for The Greywater Catacombs (Grade II).' : 'Cleared Hollow Oak Tomb (Grade I): +15 renown.', good: !(i % 3)}); q.hud.open({k: 'feed', back: 'realm'});`],
  // WATCH AGAIN, the older happenings beyond the dungeon (iq-m5-192): the feed's plate, then the sheet with four to watch
  ['beyond', `const B = await import('/src/sim/beyond.js'), g = q.guild, ns = Object.keys(g.heroes); window.__beyondWas = JSON.stringify(g.realm.beyond || null); g.realm.beyond = {n: 0, list: []};
    B.noteBeyond(g, {kind: 'cultraid', seed: 11, party: B.townWatch(2, 14), lv: 14, grade: 2, won: false, night: true, land: {region: 'vellmarch'}, where: 'Millbrook', sub: 'The watch of Millbrook', line: 'The Ashen Cult raided Millbrook.'});
    B.noteBeyond(g, {kind: 'squad', seed: 12, party: B.snapParty(g, ns.slice(0, 3)), lv: 12, grade: 2, fam: 'undead', won: true, land: {terrain: 'farm'}, where: 'Reedmarsh Crypt', sub: 'The Grey Pennants at Reedmarsh Crypt', line: 'The Grey Pennants cleared Reedmarsh Crypt.'});
    B.noteBeyond(g, {kind: 'rescue', seed: 13, party: B.snapParty(g, ns.slice(0, 4)), lv: 12, grade: 2, won: true, by: 'village', land: {terrain: 'farm'}, where: 'the Barrow of Ashes', sub: 'Out of the Barrow of Ashes', line: 'Bearers from Millbrook carried the Company out of the Barrow of Ashes.'});
    B.noteBeyond(g, {kind: 'lend', seed: 14, party: B.snapParty(g, ns.slice(0, 1)), lv: 12, grade: 2, won: true, land: {terrain: 'farm'}, where: 'Greywater', sub: 'A hero lent to the Iron Wolves', line: 'A hero went to help the Iron Wolves.'}); g.realm.loans = (g.realm.loans || []).concat([{beyond: g.realm.beyond.n, phase: 'job', audit: true}]);
    q.hud.open({k: 'feed'}); q.hud.open({k: 'beyond', prev: q.hud.modal});`],
  ['beyond-done', `const g = q.guild; g.realm.loans = (g.realm.loans || []).filter(L => !L.audit); g.realm.beyond = JSON.parse(window.__beyondWas || 'null') || {n: 0, list: []}; q.hud.open({k: 'feed'});`],
  ['away', `const L = []; for (let i = 0; i < 40; i++) L.push({day: 2 + Math.floor(i/6), name: ["Miller's Barrow", "Sexton's Cellar", 'Hollow Oak Tomb', 'Greywater Catacombs'][i % 4], won: i % 5 !== 0, floors: 1, gold: 120 + i*7, items: 4, best: i % 7 === 0 ? {name: 'Whisperthorn', rar: 'leg', power: 120} : null, fallen: [], injured: []});
    q.guild.realm.report = {hours: 61.5, lived: 2.6, days: 8, log: L, levels: [['Brann', 4, 9], ['Wren', 4, 9], ['Odrin', 4, 8], ['Brynja', 4, 9]], gold: 18350, renown: 640, rank: 'E', rooms: true, feed: [], gone: []}; q.hud.open({k: 'away'});`],
  ['town', `q.guild.gold = 5000; q.guild.realm.renown = 400; q.hud.open({k: 'town'}); await new Promise(r => setTimeout(r, 1500));`],
  ['town-happen', `await q.testHappen('brawl', {luck: -1}); await new Promise(r => setTimeout(r, 1200));`],
  ['town-happen-caption', `q.hud.happenWatch = q.hud.townHappen && q.hud.townHappen[0] && q.hud.townHappen[0].key; await new Promise(r => setTimeout(r, 300));`],
  ['board', `q.hud.open({k: 'notices', back: 'town'});`],      // (the Board's parts are sheets of their own, iq-m5-176)
  ['merchant', `q.hud.open({k: 'merchant', back: 'town'});`],
  ['temple', `const n = Object.keys(q.guild.heroes)[0]; q.guild.heroes[n].injuredUntil = q.guild.clock + 3000; q.hud.open({k: 'temple', back: 'town'});`],
  ['stables', `q.hud.open({k: 'stables', back: 'town'});`],
  // what waits for you (iq-m5-184, B1): a request and an urgent notice on GUILD, a room to raise on HALL, a path on HEROES;
  // the shortcuts (F1): a town the Company is not in with ORDER BY COURIER, the gold opening the ledger
  ['waits-guild', `const G = q.guild, RE = await import('/src/sim/realm.js'), TW = await import('/src/sim/town.js'); window.__wq = G.realm.request; G.realm.request = {id: 'x', name: 'The Ashen Pact', until: G.clock + 6*RE.HOUR, site: 'thornfield', col: '#a04040', kind: 'help'}; TW.fixTown(G).urgent = {site: 'thornfield', until: G.clock + 2*RE.DAY, why: 'Hurry.'}; (await import('/src/view/waits.js')).forgetSeen(); q.hud.open({k: 'guild'});`],
  ['waits-guild-map', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 400));`],
  ['waits-hall', `const G = q.guild, TW = await import('/src/sim/town.js'); G.realm.request = window.__wq || null; TW.fixTown(G).urgent = null; window.__wp = G.project; G.project = null; window.__wg = G.gold; G.gold = 99999; q.hud.open({k: 'hallmap'}); q.hall.cam = null; await new Promise(r => setTimeout(r, 1200));`],
  ['waits-heroes', `const G = q.guild; G.project = window.__wp || null; G.gold = window.__wg; const n = Object.keys(G.heroes).find(n => !G.company.members.includes(n)) || Object.keys(G.heroes)[0], h = G.heroes[n]; window.__wh = [n, h.lv, h.sub]; h.lv = Math.max(10, h.lv || 1); delete h.sub; q.hud.open({k: 'roster'});`],
  ['waits-done', `const G = q.guild, [n, lv, sub] = window.__wh || []; if (n){ G.heroes[n].lv = lv; if (sub) G.heroes[n].sub = sub; } q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 300));`],
  ['town-away', `q.hud.open({k: 'town', place: 'saltmere'}); await new Promise(r => { const t0 = Date.now(), f = () => (q.town && q.town.ready) || Date.now() - t0 > 20000 ? r() : setTimeout(f, 200); f(); }); await new Promise(r => setTimeout(r, 600));`],
  ['svcs-courier', `q.hud.open({k: 'svcs', place: 'saltmere', via: 'courier', back: 'town'});`],
  ['svcs-left', `q.hud.basket = null; q.hud.open({k: 'svcs', place: 'saltmere', via: 'person', back: 'town'});`],      // a town's SERVICES in the shared pattern: the Company gone from it (iq-m5-334x)
  ['svc-market-courier', `q.hud.open({k: 'svc', place: 'saltmere', svc: 'market', via: 'courier', back: 'town'});`],
  ['ledger-strip', `q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 300)); q.hud.openLedger();`],
  ['ranks', `for (let h = 0; h < 24*20; h++) q.advance(75); q.hud.open({k: 'raids', tab: 'guilds', back: 'realm'}); q.hud.note = null;`],      // every guild ranked: RAIDS › GUILDS (OTHER GUILDS until the menu merges of 15 Dec)
  // the other guilds and the groups on the roads (iq-m5-054)
  ['ranks-deepest', `for (let h = 0; h < 24*20; h++) q.advance(75); q.hud.open({k: 'raids', tab: 'guilds', board: 'deepest', back: 'realm'}); q.hud.note = null;`],
  ['ranks-fastest', `for (let h = 0; h < 24*20; h++) q.advance(75); q.hud.open({k: 'raids', tab: 'guilds', board: 'fastest', back: 'realm'}); q.hud.note = null;`],
  ['rival', `for (let h = 0; h < 24*20; h++) q.advance(75); const L = q.guild.realm.rivals.list.filter(z => z.alive), z = L[0]; z.hist = [{day: 3, kind: 'road', text: 'Blocked the Company on the road.', d: -4}, {day: 5, kind: 'dungeon', text: 'Fought a boss alongside the «G» in Thornfield Ossuary.', d: 10}]; z.grudge = 1; q.hud.open({k: 'rival', id: z.id, back: 'realm'}); q.hud.note = null;`],
  ['group-loan', `const g = q.guild, Ri = await import('/src/sim/rivals.js'), RL = await import('/src/sim/realm.js'); if (!Object.keys(g.heroes).some(n => !g.company.members.includes(n))){ const f = g.heroes[g.company.members[1]]; g.heroes['Tamsin Reed'] = Object.assign(JSON.parse(JSON.stringify(f)), {gear: {}, duty: 'party', injuredUntil: 0}); }
    if (!(g.realm.loans || []).length){ const r = g.realm.rivals.list.find(z => z.alive), s = RL.SITES.find(z => !z.gone && g.realm.sites[z.id] && g.realm.sites[z.id].state === 'charted'); g.realm.request = {from: r.id, name: r.name, col: r.banner.cols[0], kind: 'lend', until: g.clock + 6*RL.HOUR, site: s.id, gold: 400, text: ''}; Ri.answerRequest(g, true, () => {}, () => null); }
    const Ln = g.realm.loans[0]; for (let k = 0; k < 400 && Ln && Ln.phase !== 'job'; k++) q.advance(RL.HOUR/4); q.hud.open({k: 'group', unit: {k: 'loan', id: (g.realm.loans[0] || {id: 0}).id}, back: 'realm'}); q.hud.note = null;`],      // (a lent hero's card, iq-m5-144)
  ['group-rival', `for (let h = 0; h < 24*20; h++) q.advance(75); const z = q.guild.realm.rivals.list.filter(z => z.alive)[1]; q.hud.open({k: 'group', unit: {k: 'rival', id: z.id}, back: 'realm'}); q.hud.note = null;`],
  ['group-laid', `for (let h = 0; h < 24*20; h++) q.advance(75); const z = q.guild.realm.rivals.list.filter(z => z.alive && z.heroes.length >= 3)[2]; q.guild.realm.ambush = {id: z.id, name: z.name, col: '#7a1e1a', from: 1, until: 99}; q.hud.open({k: 'group', unit: {k: 'rival', id: z.id}, back: 'realm'}); q.hud.note = null;`],
  // a dungeon hero's skill popup, a squad's card and following a squad (iq-m5-071)
  ['hero-skill-pop', `const h = q.run.heroes.find(z => z.skills && z.skills.length) || q.run.heroes[0]; q.hud.open({k: 'hero', id: h.id}); if (h.skills && h.skills[0]) q.hud.modal.pop = {k: 'skill', id: h.skills[0].id, live: true};`],
  ['hero-skill-swap', `const h = q.run.heroes.find(z => z.skills && z.skills.length) || q.run.heroes[0], gh = q.guild.heroes[h.name], S = await import('/src/sim/skills.js'); if (h.skills && h.skills[0]){ S.setDownSkill(gh, h.skills[0].id, q.guild); const k = Object.keys(S.known(gh, q.guild)).find(id => !h.skills.some(z => z.id === id)); if (k) S.carrySkill(gh, k, q.guild); } q.hud.open({k: 'hero', id: h.id});`],
  ['group-squad', `const g = q.guild, co = new Set(g.company.members), free = Object.keys(g.heroes).filter(n => !co.has(n)); for (const n of free) g.heroes[n].duty = 'party'; for (let i = free.length, k = 0; i < 4; i++, k++){ const src = g.heroes[g.company.members[k % g.company.members.length]]; g.heroes[['Gisela Pike', 'Theo Rudd', 'Jinx Orme', 'Hal Brook'][i]] = Object.assign(JSON.parse(JSON.stringify(src)), {duty: 'party', injuredUntil: 0}); } let s = null; for (let h = 0; h < 24*60 && !s; h++){ q.advance(75); s = ((g.squads || {}).list || []).find(z => z.trip && z.trip.sq); } s = s || ((g.squads || {}).list || [])[0]; q.hud.open({k: 'group', unit: {k: 'squad', id: s.id}, back: 'realm'}); q.hud.note = null;`],
  ['follow-squad', `const g = q.guild, co = new Set(g.company.members), free = Object.keys(g.heroes).filter(n => !co.has(n)); for (const n of free) g.heroes[n].duty = 'party'; for (let i = free.length, k = 0; i < 4; i++, k++){ const src = g.heroes[g.company.members[k % g.company.members.length]]; g.heroes[['Gisela Pike', 'Theo Rudd', 'Jinx Orme', 'Hal Brook'][i]] = Object.assign(JSON.parse(JSON.stringify(src)), {duty: 'party', injuredUntil: 0}); } let s = null; for (let h = 0; h < 24*60 && !s; h++){ q.advance(75); s = ((g.squads || {}).list || []).find(z => z.trip && z.trip.sq); } s = s || ((g.squads || {}).list || [])[0]; q.hud.followSquadOn(s.id); q.hud.note = null; await new Promise(r => setTimeout(r, 700));`],
  ['group-raiders', `const P = q.raidSoon(20); q.advance(Math.max(1, P.road.leave - q.guild.clock + (P.at - P.road.leave)/2)); q.hud.open({k: 'group', unit: {k: 'raiders'}, back: 'realm'}); q.hud.note = null;`],      // (the raiders on their road, iq-m5-197)
  ['group-travellers', `q.hud.open({k: 'group', unit: {k: 'travellers', kind: 'pilgrims', n: 4, to: [1200, 1400], from: [900, 900]}, back: 'realm'});`],
  ['group-company', `q.hud.open({k: 'group', unit: {k: 'company', mode: 'camp'}, back: 'realm'});`],
  ['group-figure', `const G = q.guild, N = Object.keys(G.heroes); window.__stab0 = G.realm.stable || 0; G.realm.stable = 2; q.hud.open({k: 'group', unit: {k: 'company', mode: 'foot', who: N[1] || N[0]}, back: 'realm'});`],      // a figure tapped in the wagon's file (iq-m5-333)
  ['group-figure-wagon', `const G = q.guild, N = Object.keys(G.heroes); q.hud.open({k: 'group', unit: {k: 'company', mode: 'foot', who: N[1] || N[0], all: N.slice(1, 3)}, back: 'realm'}); G.realm.stable = window.__stab0 || 0;`],
  ['realm-feed5', `const R = q.guild.realm, d = Math.floor(q.guild.clock/1800) + 1; window.__feed0 = R.feed.length; R.feed.push({day: d, text: 'Ironbark Company cleared the Sunken Cloister at Grade IV and came home with a hoard.'}, {day: d, text: 'The Ashen Cult was seen on the road north of Greywater, three wagons and a dozen hooded riders.', bad: true}, {day: d, text: 'Brann reached level 41.', good: true}, {day: d, text: 'A new lair opened in the Gloamfen: rumours of a great serpent in the reeds below Fenwick.'}); q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 300));`],      // the feed's five lines at the map's foot (iq-m5-333)
  ['realm-feed-back', `const R = q.guild.realm; if (window.__feed0 != null) R.feed.length = window.__feed0; window.__feed0 = null; q.hud.open({k: 'realm'});`],
  ['realm-rivals', `q.hud.open({k: 'realm'}); q.realm.setZoom(1); q.realm.cam = [320, 700]; q.realm.follow = false; await new Promise(r => setTimeout(r, 700));`],
  // a set's two moments, the longest words they carry (src/view/setshow.js, build 430)
  ['set-moment', `const SM = await import('/src/view/setshow.js'); q.hud.ask = null; if (q.guild.realm.beasts) q.guild.realm.beasts.ask = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600)); SM.playMoment({k: 'piece', id: 'slag', p: 1, at: 3, t0: null, held: [0, 1], rest: ['Saltwatch Oilskin', "Low King's Ring", 'Militia Cockade', 'Saltwatch Oilskin']}); for (let i = 0; i < 100 && (SM.momentNow() || {}).t0 == null; i++) await new Promise(r => setTimeout(r, 100)); if (!SM.momentOn() || SM.momentNow().t0 == null) throw new Error('the moment never showed');`],
  ['set-moment-whole', `const SM = await import('/src/view/setshow.js'), G = q.guild, who = Object.keys(G.heroes)[0], H = G.heroes[who]; q.hud.ask = null; if (G.realm.beasts) G.realm.beasts.ask = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600)); SM.playMoment({k: 'whole', id: 'starwell', who, at: 4, t0: null, held: [0, 1, 2, 3, 4], hero: SM.wearerSpec(who, H), words: (await import('/src/sim/sets.js')).setReading('starwell', H, who), rest: ['Saltwatch Oilskin', "Low King's Ring", 'Militia Cockade', 'Saltwatch Oilskin']}); for (let i = 0; i < 100 && (SM.momentNow() || {}).t0 == null; i++) await new Promise(r => setTimeout(r, 100)); if (!SM.momentOn() || SM.momentNow().t0 == null) throw new Error('the moment never showed');`],
  ['wall', `for (let h = 0; h < 24*4; h++) q.advance(75); const G = q.guild, W = G.realm.wall || [], p = W.slice().reverse().find(z => z.rid != null) || null, z = (p && G.realm.rivals.list.find(r => r.id === p.rid)) || G.realm.rivals.list.find(r => r.alive); q.hud.open({k: 'rival', id: z.id, prev: {k: 'raids', tab: 'guilds', prev: {k: 'guild'}}}); q.hud.note = null;`],      // the wall's talk on a guild's own page, WHAT THEY SAY (the menu merges of 15 Dec)
  ['request', `q.guild.realm.request = {from: 1, name: 'Sable Lantern', col: '#7a1e1a', kind: 'lend', until: q.guild.clock + 400, site: 'sexton', gold: 400, text: 'Sable Lantern asks to borrow a hero for a day for a run at Sexton Cellar. They offer 400 gold and owe the guild a favour.'}; q.hud.open({k: 'request', back: 'realm'});`],
  ['realm-request', `q.hud.open({k: 'realm'});`],
  ['guild-request', `q.hud.open({k: 'guild'});`],      // the Guild screen's waiting line: a request to answer (iq-m5-176)
  // the Party Finder (iq-m5-211, PF3): HEROES › FINDER with a queue, an ask, a run out and the last runs; the hero page's
  // line; the request card for a run (a hero of the guild, then one of the Company); the wall's › OPEN IN THE FINDER; the
  // Charter's switch; what waits on HEROES; the Company's card while one of it is out. finder-clean puts the guild back
  ['finder', `const G = q.guild, FI = await import('/src/sim/finder.js'), RE = await import('/src/sim/realm.js'); if (!Object.keys(G.heroes).some(n => !G.company.members.includes(n))){ const f = G.heroes[G.company.members[1]]; G.heroes['Tamsin Reed'] = Object.assign(JSON.parse(JSON.stringify(f)), {gear: {}, duty: 'party', injuredUntil: 0}); }
    const F = FI.fixFinder(G), r = G.realm.rivals.list.find(z => z.alive && z.banner), s = RE.SITES.find(z => !z.gone && G.realm.sites[z.id] && G.realm.sites[z.id].state === 'charted') || RE.SITES[0], co = G.company.members.filter(n => G.heroes[n]);
    window.__fw = JSON.stringify({queue: F.queue, asks: F.asks, log: F.log, loans: G.realm.loans || [], request: G.realm.request || null, wall: (G.realm.wall || []).length, mode: G.charter.finder || null}); window.__fr = {r: r.id, s: s.id};
    for (const n of Object.keys(G.heroes).filter(n => !co.includes(n)).slice(0, 2)) FI.putOnFinder(G, n, true); FI.putOnFinder(G, co[0], true);
    F.asks.push({id: 9001, from: r.id, guild: r.name, col: r.banner.cols[0], site: s.id, grade: s.grade, want: 'heal', lv: 3, fee: 520, at: G.clock, until: G.clock + 6*RE.HOUR, short: true, young: true});
    F.log.push({id: 9002, name: co[1], guild: r.name, site: s.id, won: true, gold: 640, xp: 1200, renown: 1.2, piece: 'Ashwood Longbow of the Long Watch', short: true, at: G.clock - 100}, {id: 9004, name: co[0], guild: r.name, site: s.id, won: false, fell: true, gold: 120, xp: 0, renown: 0, at: G.clock - 50});
    (G.realm.loans = G.realm.loans || []).push({id: 9003, name: co[co.length - 1], kind: 'finder', from: r.id, guild: r.name, col: r.banner.cols[0], site: s.id, comp: true, phase: 'job', start: G.clock, end: G.clock + 900, jobEnd: G.clock + 600, inAt: G.clock, outAt: G.clock + 600, path: null});
    q.hud.open({k: 'finder'});`],
  ['finder-folds', `q.hud.open({k: 'finder', flog: true, fwho: 'fit'});`],      // THE PARTY FINDER in the shared pattern: the last runs unfolded (iq-m5-334y)
  ['finder-all', `q.hud.open({k: 'finder', fwho: 'all'});`],      // WHO COULD GO, everyone, those who cannot last with why (433)
  ['finder-hero', `const G = q.guild, n = Object.keys(G.heroes).find(n => !G.company.members.includes(n)); q.hud.open({k: 'ghero', name: n, prev: {k: 'finder'}});`],
  ['finder-hero-out', `const G = q.guild, co = G.company.members.filter(n => G.heroes[n]); q.hud.open({k: 'ghero', name: co[co.length - 1], prev: {k: 'roster'}});`],
  ['finder-roster', `q.hud.open({k: 'roster'});`],
  ['finder-company', `q.hud.open({k: 'realm', co: true}); await new Promise(r => setTimeout(r, 600));`],
  ['finder-request', `const G = q.guild, RE = await import('/src/sim/realm.js'), r = G.realm.rivals.list.find(z => z.id === window.__fr.r), s = RE.siteById(window.__fr.s), co = G.company.members.filter(n => G.heroes[n]), free = Object.keys(G.heroes).filter(n => !co.includes(n));
    G.realm.request = {from: r.id, name: r.name, col: r.banner.cols[0], kind: 'finder', by: 'ask', ask: 9001, until: G.clock + 6*RE.HOUR, site: s.id, grade: s.grade, want: 'heal', lv: 3, gold: 520, hero: free[0], picks: [free[0], ...co.slice(0, 2), ...free.slice(1, 3)], hours: 31, short: true, young: true, text: r.name + ' wants someone who heals of level 3 or better for a run at ' + s.name + '. They pay 520 gold and a share of the haul by heads.'};
    q.hud.open({k: 'request', prev: {k: 'finder'}});`],
  ['finder-request-co', `const G = q.guild, Q = G.realm.request; Q.hero = Q.picks[1]; Q.by = 'offer'; Q.gold = 0; Q.short = false; q.hud.open({k: 'request', prev: {k: 'finder'}});`],
  ['finder-waits', `q.hud.note = null; q.hud.tabTo('heroes');`],
  ['finder-sheet-request', `q.hud.open({k: 'finder'});`],
  // RECENT (iq-m5-334z): every kind of entry made through the sim's answers; the list, an open entry, a passed one, a note,
  // the pact's card taken up again over the map
  ['recent', `const F = await import('/tools/recentfill334z.mjs'); await F.fillRecent(q); q.hud.open({k: 'recent', prev: {k: 'guild', back: 'realm'}});`],
  ['recent-p2', `q.hud.open({k: 'recent', prev: {k: 'guild', back: 'realm'}, pg: {recent: 1}});`],
  ['recent-open', `const RS = await import('/src/sim/recentstate.js'), e = (RS.recentGroups(q.guild).open[0] || {}).e; q.hud.open({k: 'recent', pop: e ? e.n : null, back: 'realm'});`],
  ['recent-passed', `const RS = await import('/src/sim/recentstate.js'), e = (RS.recentGroups(q.guild).passed[0] || {}).e; q.hud.open({k: 'recent', pop: e ? e.n : null, back: 'realm'});`],
  ['recent-note', `const RS = await import('/src/sim/recentstate.js'), e = (RS.recentGroups(q.guild).notes[0] || {}).e; q.hud.open({k: 'recent', pop: e ? e.n : null, back: 'realm'});`],
  ['recent-feed', `q.hud.open({k: 'feed', back: 'realm'});`],
  ['recent-takeup', `const RS = await import('/src/sim/recentstate.js'), x = RS.recentGroups(q.guild).open.find(z => z.e.k === 'pact'); if (x) RS.takeUp(q.guild, x.e.n); q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600));`],
  ['recent-clean', `const G = q.guild; if (G.realm.together) G.realm.together.offer = null; G.realm.request = null; q.hud.open({k: 'realm'});`],
  ['finder-wall', `const G = q.guild, r = G.realm.rivals.list.find(z => z.id === window.__fr.r); (G.realm.wall = G.realm.wall || []).push({id: 'pf9001', who: r.name, col: r.banner.cols[0], day: Math.floor(G.clock/1800), text: 'Wanting a healer for a run at the Long Barrow, level three or better. Fair shares by heads.', pf: 9001, rid: r.id}); q.hud.open({k: 'rival', id: r.id, prev: {k: 'raids', tab: 'guilds', prev: {k: 'guild'}}});`],      // OPEN IN THE FINDER under WHAT THEY SAY on the guild's page
  ['finder-charter', `q.hud.open({k: 'charter', prev: {k: 'guild'}}); q.hud.modal.pg = {charter: 1};`],
  ['finder-clean', `const G = q.guild, FI = await import('/src/sim/finder.js'), W = JSON.parse(window.__fw), F = FI.fixFinder(G); F.queue = W.queue; F.asks = W.asks; F.log = W.log; G.realm.loans = W.loans; G.realm.request = W.request; G.realm.wall = (G.realm.wall || []).filter(p => p.id !== 'pf9001'); if (W.mode) G.charter.finder = W.mode; q.hud.open({k: 'realm'});`],
  ['vault', `const G = q.guild; G.rooms.vault = 2; const n = Object.keys(G.heroes); G.heroes[n[0]].duty = 'guard'; G.heroes[n[1]].duty = 'guard'; q.raidSoon(20); q.hud.open({k: 'vault', back: 'hallmap'});`],
  ['roster-guards', `q.hud.open({k: 'roster'});`],
  ['realm-scouts', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 300));`],
  ['room-vault', `q.guild.rooms.vault = 4; q.hud.open({k: 'room', id: 'vault', back: 'hallmap'});`],
  ['vault-after', `const G = q.guild, R = G.realm.raids; G.rooms.vault = 3; R.plan = null; R.protectUntil = G.clock + 2000; R.last = {day: 21, by: 'Crimson Wolves', won: false, gold: 1840, items: ['a', 'b', 'c'], trophy: {name: 'The Gravecaller of Hollow Oak Tomb'}, renown: 31, gear: []};
    R.stolen = [{name: 'Crimson Wolves', gold: 1840, items: [1, 2, 3], trophy: {name: 'x'}, until: G.clock + 4000}]; R.ledger.push({day: 21, text: 'Guard wages', gold: -24}, {day: 21, text: 'Brann skimmed from the coffers', gold: -9, bad: true}, {day: 22, text: 'Guard wages', gold: -24}); G.trophies.push({name: 'The Bone Warden of the Long Barrow'}); q.hud.open({k: 'vault', back: 'hallmap'}); q.advance(1); q.hud.note = null;`],
  ['raid-live', `const G = q.guild; G.realm.raids.protectUntil = 0; q.raidSoon(0); q.advance(80); q.advance(30); q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 1500));`],
  ['raid-realm', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 300));`],
  ['bestiary', `const G = q.guild; G.bestiary = {seen: {'undead|skel|brute|physical': {n: 3, kills: 9}, 'beast|wolf|skirmisher|poison': {n: 1, kills: 2}}, roles: {undead: ['brute', 'skirmisher', 'archer', 'caster', 'healer', 'summoner'], cultist: ['brute', 'archer'], beast: ['skirmisher']}, champs: {undead: 3, cultist: 1}, kills: {undead: 3412, cultist: 517, beast: 64}, done: {undead: true}};
    G.monsters = {recent: ['undead|skel|brute|physical', 'beast|wolf|skirmisher|poison'], next: 3, named: [{id: 1, given: 'Grakkavul', title: 'Bane of Brann, Twice-Returned', spec: {fam: 'cultist', look: 'red', role: 'caster', el: 'fire', head: 0, affixes: ['vampiric', 'blinking']}, returns: 2, deaths: 12, met: 15, dueAt: 9, downed: ['Brann', 'Brynja'], slain: false},
      {id: 2, given: 'Morith', title: 'the Hollow', spec: {fam: 'undead', look: 'ghoul', role: 'brute', el: 'frost', head: 0, affixes: ['splitting', 'shielded']}, returns: 0, dueAt: 4, downed: ['Wren'], slain: true}]}; q.hud.open({k: 'bestiary', prev: {k: 'guild'}});`],
  ['monsters', `q.hud.open(null); q.hud.modal = null; q.testRun({seed: 4247, site: 'palewatch'}); q.step(20); q.hud.modal = null; const H = q.run.heroes[0], ms = q.run.foes.filter(f => f.m && f.alive).slice(0, 4);
    ms.forEach((f, i) => { f.x = f.px = H.x + 1.5 + (i % 2)*2.2; f.y = f.py = H.y + (i >> 1)*2.2 - 1; f.aware = true; f.path = null; });
    if (ms[0]){ ms[0].rank = 'champion'; ms[0].crown = true; ms[0].name = 'Grakkavul the Hero-Breaker'; } if (ms[3]){ ms[3].rank = 'elite'; ms[3].elite = true; ms[3].name = 'Shielded bone brute'; ms[3].shieldMax = 40; ms[3].shield = 40; }
    q.run.heroes[1].burn = {t: 3, dps: 4}; q.run.heroes[2].poison = {t: 3, dps: 4}; (q.run.heroes[3] || q.run.heroes[0]).chill = 2; await new Promise(r => setTimeout(r, 400));`],
  ['forge', `const G = q.guild; G.rooms.forge = 3; G.gold = 90000; G.materials = {scrap: 90, dust: 60, essence: 20, ember: 4}; const n = Object.keys(G.heroes); G.heroes[n[2]].duty = 'smith';
    G.gems = [{id: 'a', k: 'ruby', t: 0}, {id: 'b', k: 'ruby', t: 0}, {id: 'c', k: 'ruby', t: 0}, {id: 'd', k: 'onyx', t: 1, fam: 'undead'}, {id: 'e', k: 'sapphire', t: 2}];
    const it = Object.values(G.heroes[n[0]].gear).find(q => q && q.rar !== 'com') || G.heroes[n[0]].gear.weapon; it.rar = it.rar === 'com' ? 'rar' : it.rar; it.sockets = [{k: 'onyx', t: 1, fam: 'undead'}, null]; it.temper = 2;
    q.hud.open({k: 'forge', back: 'hallmap'}); q.hud.sel = it.uid || it.fid || n[0] + it.slot + it.name;`],
  ['forge-long', `const G = q.guild, n = Object.keys(G.heroes), it = Object.values(G.heroes[n[0]].gear).find(z => z && z.rar !== 'com') || G.heroes[n[0]].gear.weapon; window.__fa = it.affixes; it.affixes = [{st: 'sear', v: .065}, {st: 'bleed', v: .077, greater: true}].concat(it.affixes || []).slice(0, 4); q.hud.open({k: 'forge', back: 'hallmap'}); q.hud.sel = it.uid || it.fid || n[0] + it.slot + it.name;`],      // (the longest fight affixes, wrapped on a narrow phone, iq-m5-184)
  ['forge-long-back', `const G = q.guild, n = Object.keys(G.heroes), it = Object.values(G.heroes[n[0]].gear).find(z => z && z.rar !== 'com') || G.heroes[n[0]].gear.weapon; it.affixes = window.__fa; q.hud.open({k: 'forge', back: 'hallmap'});`],
  ['forge-who-all', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'work', fw: 'all'});`],      // the forge's WHO chip (iq-m5-334u)
  ['forge-raise', `const G = q.guild; G.rooms.forge = 3; G.project = null; q.hud.open({k: 'forge', back: 'hallmap', tab: 'forge'});`],      // THE FORGE tab: raise it a tier, its cost and what it gives (the user, 15 Dec)
  ['forge-full', `const G = q.guild; G.rooms.forge = 5; q.hud.open({k: 'forge', back: 'hallmap', tab: 'forge'});`],      // THE FORGE tab at its last tier
  ['forge-gems', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'gems'});`],
  ['forge-new', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'new'});`],
  ['forge-smiths', `const m = await import('/src/sim/forge.js'); const G = q.guild; G.forge.offer = null; G.forge.master = null; m.offerMaster(G, 'road', 'The Pale Watch'); m.setJourneyman(G, true); const it = G.stash.find(z => z.rar !== 'com') || G.stash[0]; if (it) m.order(G, 'temper', it); m.order(G, 'forge', null, {slot: 'chest', cls: 'cleric'}); q.hud.open({k: 'forge', back: 'hallmap', tab: 'smiths'}); q.hud.note = null;`],
  ['forge-queue', `q.hud.open({k: 'forge', back: 'hallmap', tab: 'queue'});`],
  ['forge-master', `const m = await import('/src/sim/forge.js'); m.hireMaster(q.guild); q.hud.open({k: 'forge', back: 'hallmap', tab: 'smiths'}); q.hud.note = null;`],
  ['forge-roll', `const m = await import('/src/sim/forge.js'), I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), G = q.guild, RL = m.fixRoll(G); RL.oathwall = {v: .38, from: 'Hauberk of Oath of the Wall', day: 40}; RL.lastlight = {v: .15, from: 'Band of Last Light', day: 52}; RL.sunward = {v: .33, from: 'Talisman of Sunward Mercy', day: 61}; RL.split = {v: .14, from: 'Longbow of Split Fletching', day: 70}; RL.stormcall = {v: .08, from: 'Mace of Stormcall', day: 71};
    const e = I.makeItem(R.rng(182), 30, 2, 'epi', {slot: 'amulet', kind: 'amulet'}); e.uid = 'i' + (G.nextItem++); G.stash.push(e); q.hud.open({k: 'forge', back: 'hallmap', tab: 'roll'}); q.hud.note = null;`],      // the Armourer's Roll and IMPRINT (iq-m5-199)
  ['forge-choose', `const m = await import('/src/sim/forge.js'), I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), G = q.guild; G.rooms.forge = Math.max(G.rooms.forge || 0, 3); G.gold = Math.max(G.gold, 90000); G.materials = Object.assign(G.materials || {}, {scrap: 90, dust: 60, essence: 20, ember: 4}); const e = I.makeItem(R.rng(183), 30, 2, 'epi', {slot: 'weapon', kind: 'sword'}); e.uid = 'i' + (G.nextItem++); G.stash.push(e); const A = m.reforgeable(e), st = m.stewardAffix(e, null); q.hud.open({k: 'forge', back: 'hallmap', tab: 'items'}); q.hud.sel = e.uid; q.hud.rfA = {key: e.uid, ai: A.find(j => j !== st)}; q.hud.note = null;`],      // the reforge's CHOOSE AFFIX (iq-m5-199, the spec's 5A)
  ['roster-smith', `q.hud.open({k: 'roster'});`],
  ['charter', `q.guild.name = 'The Lantern Wardens of Highmoor Vale'; q.hud.open({k: 'charter', prev: {k: 'guild'}});`],
  ['charter-money', `q.hud.open({k: 'charter', prev: {k: 'guild'}, ct: 'money'});`],      // THE CHARTER's tabs (iq-m5-334u)
  ['charter-work', `q.hud.open({k: 'charter', prev: {k: 'guild'}, ct: 'work'});`],
  ['houses', `const G = q.guild, H = G.realm.houses, C = G.realm.cult; C.threat = 74; C.assaults = 2; C.held = 1; H.rep = {varrow: 640, ashcombe: 180, morrandt: 20}; H.patron = {ashcombe: {site: 'thornfield', until: G.clock + 4000, posted: 3}}; H.nextBall = 25; H.nextFair = 31; q.hud.open({k: 'houses', prev: {k: 'guild'}});`],
  ['town-ball', `const G = q.guild, H = G.realm.houses, t = G.clock; H.ball = {host: 'morrandt', day: 9, from: t - 100, to: t + 4000, guests: G.realm.rivals.list.filter(z => z.alive).slice(0, 6).map(z => z.id)}; q.hud.open({k: 'town'}); await new Promise(r => setTimeout(r, 2500));`],
  ['realm-cult', `const G = q.guild; G.realm.raids.live = null; G.realm.raids.plan = {by: 'cult', name: 'The Ashen Cult', cols: ['#3a0e0e', '#ff7a3a'], at: G.clock + 600, seen: G.clock, tries: 0, cult: true}; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 400));`],
  ['company', `const G = q.guild, sq = await import('/src/sim/squads.js'), co = await import('/src/sim/company.js'); G.rooms.barracks = 2; const C = [['knight', 'Gerrit Holloway-Marchbanks'], ['cleric', 'Frideswide Penhallow'], ['mage', 'Hieronymus Coldharbour'], ['ranger', 'Bracken Fairweather'], ['knight', 'Halvard Stroud'], ['cleric', 'Columba Dallow'], ['mage', 'Peregrine Esk']];
    for (const [cls, n] of C) G.heroes[n] = {cls, lv: 7, xp: 0, perks: [], acumen: .6, traits: ['brave', 'strong'], gear: {}, mood: 0, duty: 'party'};
    co.fixCompany(G); const k = G.company.members[1]; G.heroes[k].injuredUntil = G.clock + 2000; sq.squadsHour(G, {}); const S = sq.fixSquads(G).list[0]; if (S){ S.record = {won: 12, lost: 3, gold: 48211, renown: 300}; S.trip = {site: 'sexton', ent: 0, party: S.members.slice(), seed: 1, start: G.clock - 50, arrive: G.clock + 60, done: G.clock + 200, end: G.clock + 300, path: co.pathBetween('hall', 'sexton')}; }
    G.realm.trip.stand = {[k]: 'Halvard Stroud'}; q.hud.open({k: 'company', back: 'realm'});`],
  ['company-pack', `const G = q.guild, P = await import('/src/sim/pack.js'), F = await import('/src/sim/forge.js'); const K = P.fixPack(G); K.items = []; K.log = []; const T = G.realm.trip || (G.realm.trip = {}); T.phase = 'home'; T.place = 'highmoor'; T.party = T.party && T.party.length ? T.party : Object.keys(G.heroes).slice(0, 4);
    { const I = await import('/src/sim/items.js'), r = (await import('/src/sim/rng.js')).rng(77); [['weapon', 'sword', 'rar'], ['chest', 'plate', 'epi'], ['ring', 'ring', 'unc'], ['boots', 'leather', 'com'], ['offhand', 'tome', 'leg']].forEach(([slot, kind, rar], i) => K.items.push(Object.assign(I.makeItem(r, 8 + i, 0, rar, {slot, kind}), {uid: 'pk' + i, got: {at: G.clock, where: i % 2 ? 'saltmere' : 'highmoor', how: i % 2 ? 'found' : 'bought'}}))); }
    K.items.push({uid: 'pkc1', kind: 'curio', id: 'hl_comb', name: "A mermaid’s comb", from: 'Found at the night market', got: {at: G.clock, where: 'saltmere', how: 'found'}}); K.gems = [{gem: F.rollGem((await import('/src/sim/rng.js')).rng(5), 3), got: {at: G.clock, where: 'highmoor'}}];
    K.log = [{day: 12, text: 'Sold 3 pieces nobody can use in Highmoor for 214 gold: the pack was full.'}, {day: 13, text: 'Wren wears the Ashwood Longbow at once (bought at Highmoor).'}]; q.hud.open({k: 'company', back: 'realm', tab: 'pack'});`],
  ['company-pack-tip', `q.hud.open({k: 'company', back: 'realm', tab: 'pack'}); q.hud.modal.tip = 'packLoad';`],
  ['company-next', `q.hud.open({k: 'company', back: 'realm', tab: 'next'}); const co = await import('/src/sim/company.js'); co.setNext(q.guild, 'sexton');`],
  ...['towns', 'quests', 'hunts'].map(t => ['company-next-' + t, `q.hud.open({k: 'company', back: 'realm', tab: 'next', nt: '${t}'});`]),      // NEXT STOP's tabs (iq-m5-334n)
  ['company-next-grade', `q.hud.open({k: 'company', back: 'realm', tab: 'next', nt: 'dungeons', nsort: 'grade'});`],
  ['company-next-dest', `q.hud.open({k: 'company', back: 'realm', tab: 'next', dest: true});`],
  ['company-next-map', `q.hud.open({k: 'company', back: 'realm', tab: 'next'}); q.hud.pickOnMap(q.hud.modal); await new Promise(r => setTimeout(r, 600));`],
  ['company-next-map-end', `q.hud.choosing = null; q.hud.open({k: 'realm'});`],
  ['company-squads', `q.hud.open({k: 'company', back: 'realm', tab: 'squads'});`],
  ['company-swap', `q.hud.open({k: 'company', back: 'realm', swap: q.guild.company.members[2]});`],
  // a Company of six (iq-m5-093): the founders fixed, the extra seats open, locked or filled; the Steward's card for a new seat;
  // a change far from home (the picker says what follows); a member's row with the one keeping the seat; six in a dungeon
  ['seat-ask', `const G = q.guild, co = await import('/src/sim/company.js'); for (const [cls, n] of [['cleric', 'Ysolde Marrowby'], ['rogue', 'Pell Ashdown'], ['bard', 'Corwen Lisle']]) if (!G.heroes[n]) G.heroes[n] = {cls, lv: 9, xp: 0, perks: [], acumen: .6, traits: ['brave'], gear: {}, mood: 0, duty: 'party', came: {by: 'start'}};
    G.realm.rank = 'C'; G.realm.renown = Math.max(G.realm.renown || 0, 15000); G.company.opened = 4; G.realm.seatAsk = null; co.seatHour(G); q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 400));`],
  ['company-seats', `const G = q.guild, co = await import('/src/sim/company.js'); if (G.realm.seatAsk) G.realm.seatAsk.answer = 'later'; G.realm.rank = 'C'; q.hud.open({k: 'company', back: 'realm'});`],
  ['company-six', `const G = q.guild, co = await import('/src/sim/company.js'); G.realm.rank = 'A'; G.realm.renown = Math.max(G.realm.renown, 200000); co.promote(G, 'Pell Ashdown', null); co.promote(G, 'Corwen Lisle', null); q.hud.open({k: 'company', back: 'realm'});`],
  ['company-swap-away', `const G = q.guild, M = G.company.members, T = G.realm.trip || (G.realm.trip = {}); Object.assign(T, {phase: 'home', place: 'highmoor', party: M.slice(), carry: [], stand: {}}); q.hud.open({k: 'company', back: 'realm', swap: 'Pell Ashdown'});`],
  ['company-swap-all', `q.hud.open({k: 'company', back: 'realm', swap: 'Pell Ashdown', sp: 'all'});`],      // (WHO TAKES THE SEAT with every hero, the refused last: view/companyswap.js, 429)
  ['company-founder', `q.hud.open({k: 'company', back: 'realm', swap: q.guild.company.members[0]});`],
  ['company-handover', `const G = q.guild, co = await import('/src/sim/company.js'), n = Object.keys(G.heroes).find(x => !G.company.members.includes(x) && !co.swapWhy(G, x, 'Pell Ashdown')); if (n) co.promote(G, n, 'Pell Ashdown'); q.hud.open({k: 'company', back: 'realm'});`],
  ['roster-six', `q.hud.open({k: 'roster', back: 'realm'});`],
  ['realm-lone', `const G = q.guild, co = await import('/src/sim/company.js'), n = Object.keys(G.heroes).find(x => !G.company.members.includes(x)) || Object.keys(G.heroes)[0], path = co.pathBetween('hall', 'town', G); (G.realm.rejoin = G.realm.rejoin || []).push({name: n, phase: 'road', from: 'hall', to: 'town', start: G.clock - 1800, end: G.clock + 7200, path, home: false}); q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600));`],
  ['site-next', `q.hud.open({k: 'site', id: 'sexton', back: 'realm'});`],
  ['realm-camp', `const G = q.guild, T = G.realm.trip; if (T.phase !== 'delve'){ T.phase = 'home'; T.place = 'millers'; T.why = "camps at Miller's Barrow"; T.readyAt = G.clock + 200; } q.hud.open({k: 'realm'}); q.realm.cam = null; await new Promise(r => setTimeout(r, 900));`],
  // the Company's camp, watched (iq-m5-100, view/campwatch.js): the camp's card, a happening's title, six with two carried wounded
  ['bivouac', `q.testCamp({loc: 'forest', kit: {shelter: 'tarp'}, wx: 'clear'}); await new Promise(r => setTimeout(r, 1500));`],
  ['bivouac-busy', `q.testCamp({loc: 'fen', n: 6, carry: Object.keys(q.guild.heroes).slice(4, 6), id: 'pedlar', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'fog'}); await new Promise(r => setTimeout(r, 4000));`],
  ['bivouac-off', `q.testCamp(null); q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 500));`],
  ['relics', `const G = q.guild, R = await import('/src/sim/relics.js'); R.gainRelic(G, 'lantern', "The Company brought it out of Sexton's Cellar"); R.gainRelic(G, "phylactery", "Holt's Lance brought it out of the Greywater Catacombs"); R.gainRelic(G, 'banner', 'Found in the Ashen Court'); R.seedRivalRelics(G); q.hud.open({k: 'relics', back: 'realm'});`],
  ['journal', `const A = await import('/src/sim/arcs.js'); A.fixArcs(q.guild); q.guild.arcs.lastStart = -9; A.arcDay(q.guild); q.guild.arcs.on.v_millers = {step: 1, since: 0, hours: 0}; q.guild.arcs.on.house_varrow = {step: 2, since: 0, hours: 0}; q.guild.arcs.done.v_roots = 3; q.guild.arcs.done.main1 = 5; q.hud.open({k: 'quests', page: 'story', prev: {k: 'guild'}});`],
  // the quest log (iq-m5-064): the story's tales from the journal state above, a town quest taken up and one offered; the log, a card each, the journal's page, the tracked line on the realm card
  ['quests', `const L = await import('/src/sim/life.js'), lf = L.fixLife(q.guild); lf.quests.push({id: 991, kind: 'letter', name: 'A Letter to Deliver', giver: 'town:3', place: 'town', steps: [{k: 'visit', place: 'saltmere'}], step: 0, state: 'open', start: 0, until: 1e9, by: 'steward', text: 'A sealed letter for someone in Saltmere, the long way down the river.'},
      {id: 992, kind: 'feud', name: 'Bad Blood', giver: 'town:4', place: 'town', steps: [{k: 'talk', npc: 'town:5'}], step: 0, state: 'offered', start: 0, until: 1e9, text: 'An old feud in Greywater is about to turn to blood.'}); q.hud.open({k: 'quests', back: 'realm'});`],
  ['quests-legend', `const L = await import('/src/sim/life.js'), LG = await import('/src/sim/legends.js'), W = await import('/src/sim/world.js'), lf = L.fixLife(q.guild), lg = LG.legendsOf(W.placeById('town'), q.guild.realm.seed)[0]; if (lg) lf.quests.push({id: 993, kind: 'legend', legend: lg.id, name: lg.name, giver: null, place: 'town', steps: [{k: 'legend', id: lg.id, place: 'town'}], step: 0, state: 'open', start: 0, until: 1e9, text: 'They say ' + lg.rumour + '.'}); q.hud.open({k: 'quests', back: 'realm'});`],      // a legend in hand and a town quest that waits, both IN HAND (iq-m5-317b)
  ['quest-card-legend', `q.hud.open({k: 'quest', key: 'life:993', prev: {k: 'quests', back: 'realm'}});`],
  ['quest-card', `q.hud.open({k: 'quest', key: 'life:991', prev: {k: 'quests', back: 'realm'}});`],
  ['quest-card-offered', `q.hud.open({k: 'quest', key: 'life:992', prev: {k: 'quests', back: 'realm'}});`],
  ['quest-card-story', `q.hud.open({k: 'quest', key: 'arc:v_millers', prev: {k: 'quests', back: 'realm'}});`],
  ['book-comm', `q.hud.open({k: 'quests', tab: 'comm', prev: {k: 'guild'}});`],      // the quest book's COMMISSIONS (iq-m5-334u)
  ['book-legends', `q.hud.open({k: 'quests', page: 'legends', prev: {k: 'guild'}});`],      // the one quest book's tabs (iq-m5-176)
  ['book-endgame', `q.hud.open({k: 'quests', page: 'endgame', prev: {k: 'guild'}});`],
  ['book-town', `q.hud.open({k: 'quests', place: 'town', back: 'town'});`],
  ['journal-quests', `q.hud.open({k: 'quests', page: 'quests', prev: {k: 'guild'}});`],
  // (iq-m5-323) the Company on the road into Highmoor with its forward camp there, the pursued quest in Highmoor: one line,
  // its hours at its end (a site's plate without a grade or level was drawn "undefined · undefined" over the hours)
  ['realm-camp323', `const G = q.guild, C = await import('/src/sim/company.js'), D = await import('/src/sim/realm.js'), L = await import('/src/sim/life.js'), QL = await import('/src/sim/questlog.js'), lf = L.fixLife(G), T0 = G.realm.trip, C0 = G.realm.camp, N0 = G.realm.next;
    lf.quests = lf.quests.filter(z => z.id !== 993); lf.quests.push({id: 993, kind: 'letter', name: "A Rival's Wager", giver: 'town:3', place: 'town', steps: [{k: 'visit', place: 'highmoor'}], step: 0, state: 'open', start: 0, until: 1e9, by: 'player', text: 'A wager to settle.'}); QL.trackQuest(G, 'life:993');
    G.realm.camp = {id: 'camp:highmoor', place: 'highmoor', at: G.clock, last: G.clock, paidDay: 0, setup: 0, daily: 0, stash: [], by: 'player', pt: C.campPt('highmoor'), msgDay: 0};
    const path = C.pathBetween('town', 'highmoor', G), hrs = C.legHours(G, path); G.realm.next = null; G.realm.trip = {phase: 'out', kind: 'move', dest: 'highmoor', path, legs: path.legs, start: G.clock - hrs*.8*D.HOUR, end: G.clock + hrs*.2*D.HOUR, party: G.company.members.slice(), carry: [], events: []};
    const pt = C.placePt('highmoor'); q.hud.open({k: 'realm'}); q.realm.setZoom(2); q.realm.follow = false; q.realm.cam = [pt[0], pt[1] + 20]; await new Promise(r => setTimeout(r, 900));
    window.__c323 = () => { G.realm.trip = T0; G.realm.camp = C0; G.realm.next = N0; G.qlog.track = null; lf.quests = lf.quests.filter(z => z.id !== 993); };`],
  ['realm-camp323b', `const G = q.guild, sp = q.realm.campSpot(G.realm.camp); q.realm.cam = [sp[0], sp[1] + 10]; await new Promise(r => setTimeout(r, 700));`],
  ['realm-tracked', `if (window.__c323){ window.__c323(); window.__c323 = null; } const QL = await import('/src/sim/questlog.js'); QL.trackQuest(q.guild, 'life:991'); QL.goQuest(q.guild, 'life:991'); q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 700)); q.guild.realm.next = null; q.guild.qlog.track = null;`],
  // the quest rework (iq-m5-111): a choice on its card and on the decision card, the pursued banner, a keeper's card
  ['quest-card-choice', `const L = await import('/src/sim/life.js'), q0 = L.fixLife(q.guild).quests.find(x => x.id === 991); q0.ask = {at: 0, def: 'sealed'}; q.hud.open({k: 'quest', key: 'life:991', prev: {k: 'quests', back: 'realm'}});`],
  ['quest-ask', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600));`],
  ['quest-banner', `const L = await import('/src/sim/life.js'), q0 = L.fixLife(q.guild).quests.find(x => x.id === 991); q0.ask = null; q0.fork = {id: 'sealed', ok: true, by: 'you', h: 0}; const QL = await import('/src/sim/questlog.js'); QL.pursueQuest(q.guild, 'life:991'); q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600));`],
  ['talk-card', `q.guild.qlog.track = null; q.hud.open({k: 'talk', pid: 'town:0', back: 'realm'});`],
  ['scene-card', `q.hud.open({k: 'realm'}); const t = await q.testScene('toll', 1, 'pay', {text: 'A toll chain across the road to Greywater. No deal to be had: the Company pays two silver a head and walks on, grumbling all the way to the next milestone.', gold: -18, renown: 2, mood: -0.01, draughts: 1, hurt: ['Wren', 'Brann'], detour: 1.5, luck: -1, lost: false}); q.advance(t + 6); await new Promise(r => setTimeout(r, 2600));`],
  ['scene-coach', `q.hud.open({k: 'realm'}); await q.testScene('highwayman', 1, null, null, null, 'coach'); q.advance(1); await new Promise(r => setTimeout(r, 900));`],
  ['scene-fight', `q.hud.open({k: 'realm'}); await q.testScene('ambush'); q.advance(20); await new Promise(r => setTimeout(r, 700));`],
  ['scene-staged', `q.hud.open({k: 'realm'}); await q.testScene('pilgrims'); q.advance(16); await new Promise(r => setTimeout(r, 700));`],
  // the places' own scenes (iq-m5-043's rough edge, iq-m5-116): the deep seam, the Long Hunt and the King's Lists, watched
  ['ps-seam', `q.hud.modal = null; await q.testPlaceScene('seam', {k: 1}); q.hud.watchScene = true; q.hud.modal = null; q.advance(6); await new Promise(r => setTimeout(r, 900));`],
  ['ps-longhunt', `q.hud.modal = null; await q.testPlaceScene('longhunt', {k: 2}); q.hud.watchScene = true; q.hud.modal = null; q.advance(6); await new Promise(r => setTimeout(r, 900));`],
  ['ps-lists', `q.hud.modal = null; await q.testPlaceScene('lists', {k: 4}); q.hud.watchScene = true; q.hud.modal = null; q.advance(6); await new Promise(r => setTimeout(r, 900));`],
  ['scene-chip', `q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 400));`],
  ['scene-chip-realm', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 400));`],
  ['ghero', `q.hud.open({k: 'ghero', name: Object.keys(q.guild.heroes)[0], back: 'realm'});`],
  ['ghero-hall', `const N = Object.keys(q.guild.heroes); q.hud.open({k: 'ghero', name: N[N.length - 1], back: 'hallmap'});`],      // a hero tapped in the hall: FOLLOW beside the arrows
  ['ghero-path', `const G = q.guild, SB = await import('/src/sim/subclasses.js'), n = G.company.members[0], gh = G.heroes[n]; window.__gpWas = window.__gpWas || G.company.members.map(m => [m, (G.heroes[m] || {}).lv, (G.heroes[m] || {}).sub]);
    for (const m of G.company.members){ const gg = G.heroes[m], s = gg && (SB.SUBS_OF[gg.cls] || [])[0]; if (s){ gg.lv = Math.max(gg.lv || 1, 12); gg.sub = s; } } q.hud.open({k: 'ghero', name: n, back: 'realm'});`],
  ['heroes-path', `q.hud.open({k: 'roster'});`],
  ['company-path', `q.hud.open({k: 'company', back: 'realm'});`],
  // iq-m5-319: the Company in its higher forms at level 46 (the widest, a Bloodsworn, among them): the guild's hero page with the form's line and ALWAYS ON, the HEROES rows, the Company card, a dungeon's hero page
  ['ghero-form', `const G = q.guild, SB = await import('/src/sim/subclasses.js'), n = G.company.members[0]; window.__gpWas = window.__gpWas || G.company.members.map(m => [m, (G.heroes[m] || {}).lv, (G.heroes[m] || {}).sub]);
    for (const m of G.company.members){ const gg = G.heroes[m], s = gg && (gg.cls === 'berserker' ? 'bloodrager' : (SB.SUBS_OF[gg.cls] || [])[0]); if (s){ gg.lv = 46; gg.sub = s; delete gg._lk; } } q.hud.open({k: 'ghero', name: n, back: 'realm'});`],
  ['ghero-form-b', `const G = q.guild, n = G.company.members.find(m => G.heroes[m] && G.heroes[m].cls === 'berserker') || G.company.members[1]; q.hud.open({k: 'ghero', name: n, back: 'realm'});`],
  ['heroes-form', `q.hud.open({k: 'roster'});`],
  ['company-form', `q.hud.open({k: 'company', back: 'realm'});`],
  ['dungeon-hero-form', `const r = q.testRun({site: 'palewatch', seed: 319}); q.step(40); q.hud.toast = null; q.hud.open({k: 'hero', id: (r.heroes.find(h => h.cls === 'berserker') || r.heroes[0]).id});`],
  ['path-back', `const G = q.guild; for (const [m, lv, sb] of window.__gpWas || []){ const gg = G.heroes[m]; if (gg){ gg.lv = lv; if (sb) gg.sub = sb; else delete gg.sub; } } window.__gpWas = null; q.hud.open({k: 'roster'});`],

  // iq-m5-063: a slot's list (every piece that fits), GIVE TO and SWAP, the stash's KEEP FOR, the Company's care in a town
  ['ghero-slot', `const g = q.guild, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), r = R.rng(63); const T = g.realm.trip; if (T){ T.phase = 'home'; T.place = 'hall'; } q.hud.showResult = null;
    const ns = Object.keys(g.heroes); for (const n of ns){ g.heroes[n].lv = Math.max(g.heroes[n].lv || 1, 20); const a = I.makeItem(r, 20, 0, 'rar', {slot: 'amulet', kind: 'amulet'}); a.uid = 'i' + (g.nextItem++); g.heroes[n].gear.amulet = a; }
    for (let i = 0; i < 6; i++){ const it = I.makeItem(r, 20, 0, ['unc', 'rar', 'epi'][i % 3], {slot: 'amulet', kind: 'amulet'}); it.uid = 'i' + (g.nextItem++); g.stash.push(it); }
    q.hud.open({k: 'ghero', name: ns[0], back: 'realm'}); q.hud.modal.pop = {k: 'slot', id: 'amulet'};`],
  ['ghero-swap', `const ns = Object.keys(q.guild.heroes); q.hud.open({k: 'ghero', name: ns[0], back: 'realm'}); q.hud.modal.pop = {k: 'slot', id: 'amulet', sub: 'swap'};`],
  ['ghero-skill-free', `const ns = Object.keys(q.guild.heroes), gh = q.guild.heroes[ns[0]], S = await import('/src/sim/skills.js'); const L = S.loadout(gh, q.guild); if (L[1]) S.setDownSkill(gh, L[1].id, q.guild); q.hud.open({k: 'ghero', name: ns[0], back: 'realm'}); q.hud.modal.said = {text: ns[0] + ' sets down a skill: slot 2 is free.', t: performance.now()};`],
  // iq-m5-318: a passive's popup (always on, no button) on a hero who knows one
  ['ghero-skill-passive', `const S = await import('/src/sim/skills.js'), G = q.guild, n = Object.keys(G.heroes).find(k => ['ranger', 'mage', 'berserker', 'knight', 'cleric'].includes(G.heroes[k].cls)) || Object.keys(G.heroes)[0], gh = G.heroes[n]; gh.lv = Math.max(gh.lv || 1, 30); const P = S.passivesOf(gh, G)[0]; q.hud.open({k: 'ghero', name: n, back: 'realm'}); if (P) q.hud.modal.pop = {k: 'skill', id: P.id};`],
  ['ghero-skill-locked', `const ns = Object.keys(q.guild.heroes); q.hud.open({k: 'ghero', name: ns[0], back: 'realm'}); q.hud.modal.pop = {k: 'lockedslot', slot: 4, lv: 40};`],      // (a slot not open yet, iq-m5-331)
  ['ghero-six', `const ns = Object.keys(q.guild.heroes), gh = q.guild.heroes[ns[0]]; gh.lv = 85; q.hud.open({k: 'ghero', name: ns[0], back: 'realm'});`],      // (six slots, iq-m5-331)
  ['ghero-skill-freepop', `const ns = Object.keys(q.guild.heroes); q.hud.open({k: 'ghero', name: ns[0], back: 'realm'}); q.hud.modal.pop = {k: 'freeslot', slot: 1};`],
  ['ghero-skill-choose', `const ns = Object.keys(q.guild.heroes), gh = q.guild.heroes[ns[0]], S = await import('/src/sim/skills.js'); gh.lv = Math.max(gh.lv || 1, 30); const L = S.loadoutSlots(gh, q.guild); L.forEach((z, i) => { if (!z){ const k = Object.keys(S.known(gh, q.guild)).find(id => !S.loadoutSlots(gh, q.guild).some(y => y && y.id === id)); if (k) S.carrySkill(gh, k, q.guild, i); } }); const k = Object.keys(S.known(gh, q.guild)).find(id => !S.loadoutSlots(gh, q.guild).some(y => y && y.id === id)); q.hud.open({k: 'ghero', name: ns[0], back: 'realm'}); q.hud.modal.swapIn = k || null;`],
  // iq-m5-280: DISMISS at the foot of a hero's page (the last page), greyed with why while mending away, and the hold card (held halfway)
  ['ghero-dismiss', `const G = q.guild, T = G.realm.trip; if (T){ T.phase = 'home'; T.place = 'hall'; } for (const z of (G.squads || {}).list || []) z.trip = null; G.realm.loans = []; G.realm.rejoin = []; G.realm.raids = Object.assign({}, G.realm.raids, {plan: null, live: null}); const n = Object.keys(G.heroes).find(k => !G.company.members.includes(k)) || 'Halvard Moor'; if (!G.heroes[n]) G.heroes[n] = Object.assign({}, G.heroes[G.company.members[0]], {name: n, gear: {}}); q.hud.showResult = null; q.hud.open({k: 'ghero', name: n, prev: {k: 'roster'}, pg: {gh: 99}});`],
  ['ghero-dismiss-no', `const G = q.guild, T = G.realm.trip; if (T){ T.phase = 'home'; T.place = 'hall'; } for (const z of (G.squads || {}).list || []) z.trip = null; G.realm.loans = []; G.realm.rejoin = []; G.realm.raids = Object.assign({}, G.realm.raids, {plan: null, live: null}); const n = Object.keys(G.heroes).find(k => !G.company.members.includes(k)) || 'Halvard Moor'; if (!G.heroes[n]) G.heroes[n] = Object.assign({}, G.heroes[G.company.members[0]], {name: n, gear: {}}); q.hud.showResult = null; G.realm.rejoin = [{name: n, phase: 'mend', from: 'hall', to: 'saltmere', start: G.clock || 0, end: (G.clock || 0) + 9000, path: []}]; q.hud.open({k: 'ghero', name: n, prev: {k: 'roster'}, pg: {gh: 99}});`],
  ['ghero-dismiss-hold', `const G = q.guild, T = G.realm.trip; if (T){ T.phase = 'home'; T.place = 'hall'; } for (const z of (G.squads || {}).list || []) z.trip = null; G.realm.loans = []; G.realm.rejoin = []; G.realm.raids = Object.assign({}, G.realm.raids, {plan: null, live: null}); const n = Object.keys(G.heroes).find(k => !G.company.members.includes(k)) || 'Halvard Moor'; if (!G.heroes[n]) G.heroes[n] = Object.assign({}, G.heroes[G.company.members[0]], {name: n, gear: {}}); q.hud.showResult = null; q.hud.open({k: 'ghero', name: n, prev: {k: 'roster'}, pg: {gh: 99}}); q.hud.modal.pop = {k: 'dismiss'}; await new Promise(r => setTimeout(r, 200)); q.hud.holding = {t0: performance.now() - 1000, key: 'dismiss:' + n, secs: 1e6, fn: () => {}, done: false};`],
  ['stash-keep', `q.hud.open({k: 'stash', page: 0}); const it = q.guild.stash.find(z => z.slot === 'amulet') || q.guild.stash[0]; if (it){ q.hud.sel = it.uid; q.hud.keepMode = it.uid; }`],
  // iq-m5-158: the item card over the stash, the piece worn now, a fine piece's card, THE HAUL and Since you left's haul
  ['card-stash', `q.hud.sel = null; q.hud.keepMode = null; q.hud.open({k: 'stash', page: 0}); const g = q.guild, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), r = R.rng(151); const w = I.makeItem(r, 20, 2, 'epi', {slot: 'weapon', kind: 'mace'}); w.uid = 'i' + (g.nextItem++); w.sockets = [{k: 'ruby', t: 1}, null]; g.stash.push(w); q.hud.tip({item: w});`],
  ['card-worn', `if (q.hud.cardOpen) q.hud.cardOpen.tab = 'worn';`],
  ['card-details', `if (q.hud.cardOpen) Object.assign(q.hud.cardOpen, {tab: null, view: 'more', pg: 0});`],      // the card's other page, MORE ABOUT IT (433)
  ['card-power', `const I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), g = q.guild, it = I.makeItem(R.rng(9), 30, 2, 'leg', {slot: 'amulet', kind: 'amulet'}); delete it.unique; it.pw = {id: 'sunward', v: .41}; it.name = 'Pendant of Sunward Mercy'; it.uid = 'i' + (g.nextItem++); g.stash.push(it); q.hud.tip({item: it, who: Object.keys(g.heroes).find(k => g.heroes[k].cls === 'paladin')});`],      // a legendary power, its range and bar (iq-m5-199)
  ['card-rests', `const I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), g = q.guild, it = I.makeItem(R.rng(10), 30, 2, 'anc', {slot: 'weapon', kind: 'dagger'}); delete it.unique; it.pw = {id: 'viper', v: .58}; it.name = "Curved Dagger of Viper's Kiss"; q.hud.tip({item: it, who: 'Brann'});`],      // a power that rests for this hero
  ['card-anc', `const I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), it = I.makeItem(R.rng(7), 20, 2, 'anc', {slot: 'weapon', kind: 'sword'}); it.temper = 2; q.hud.tip({item: it});`],
  ['haul', `q.hud.cardOpen = null; q.hud.modal = null; q.hud.showResult = q.run.seed; q.guild.applied = q.run.seed; const n = Object.keys(q.guild.heroes)[0], S = q.guild.stash; q.run.result = {renown: 45, stats: {levels: 0}, grow: {}, won: true, floors: 3, slain: 120, gold: 2345, items: S.slice(0, 8), upgrades: 2, time: 1500, fallen: [], injured: ['Wren'],
    haul: [{it: S[0], who: n, slot: S[0].slot, old: S[1], oldAt: 'stash', at: 'worn', now: n}, ...S.slice(2, 14).map((it, i) => ({it, at: ['stash', 'pack', 'sold', 'salvaged'][i % 4]}))]};`],
  // a contract's haul with names long enough to wrap: each row keeps its colours across the break (iq-m5-321, the user: "those text that line broken becomes a different text colour")
  ['away-haul-wrap', `q.hud.showResult = null; const I = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), r = RG.rng(321); const H = Object.keys(q.guild.heroes);
    const its = [['gloves', 'leg'], ['chest', 'epi'], ['weapon', 'rar'], ['helm', 'anc']].map(([slot, rar], k) => { const it = I.makeItem(r, 30, 0, rar, {slot}); it.name = ['Gauntlets of the Ashen Court', 'Hauberk of the Long Watch at Greywater', 'Warden\\'s Oath of the Pale Causeway', 'Crown of the Drowned Kings of Saltmere'][k]; return it; });
    q.guild.realm.report = {hours: 6, lived: .6, days: 2, log: [{day: 2, name: 'Hollow Oak Tomb', won: true, floors: 3, gold: 831, haul: its.map((it, i) => ({it, at: ['worn', 'pack', 'stash', 'sold'][i], who: H[i % H.length]})), hauln: 9, fallen: [], grave: [], injured: []}], levels: [], gold: 400, books: null, renown: 30}; q.hud.open({k: 'away'}); q.hud.awayHaul = 0;`],
  ['away-haul', `q.hud.showResult = null; const S = q.guild.stash; q.guild.realm.report = {hours: 6, lived: .6, days: 2, log: [{day: 2, name: 'Hollow Oak Tomb', won: true, floors: 3, gold: 831, haul: S.slice(0, 6).map((it, i) => ({it, at: ['stash', 'pack', 'sold'][i % 3]})), hauln: 14, fallen: [], grave: [], injured: []}, {day: 3, name: 'The Pale Watch', won: false, floors: 2, gold: 312, haul: [], hauln: 0, fallen: [], grave: [], injured: []}], levels: [], gold: 400, books: null, renown: 30}; q.hud.awayHaul = 0; q.hud.open({k: 'away'});`],
  ['care-svc', `q.hud.awayHaul = null; const g = q.guild, T = g.realm.trip; if (T){ T.phase = 'home'; T.place = 'saltmere'; } q.hud.sel = null; q.hud.keepMode = null; q.hud.open({k: 'svc', place: 'saltmere', svc: 'apothecary', via: 'person'});`],
  ['duty', `q.hud.open({k: 'roster', duty: Object.keys(q.guild.heroes)[1]});`],
  ['catchup', `q.hud.open({k: 'realm'}); q.hud.catchUpTest = {left: 5400, total: 16200, real: 259200, log: []};`],
  ['realm-after', `q.hud.catchUpTest = null; q.hud.open({k: 'realm'});`],
  ['results-won2', `q.hud.modal = null; q.hud.showResult = q.run.seed; q.guild.applied = q.run.seed; q.run.result = {renown: 45, stats: {levels: 2}, grow: {Brann: {lv: 9}, Wren: {lv: 9}}, won: true, floors: 3, slain: 213, gold: 12345, items: q.guild.stash.slice(0, 8), upgrades: 17, time: 1999, fallen: ['Odrin'], injured: ['Brann', 'Wren', 'Brynja']};`],
  // iq-m5-035: the hall's ledger, couriers, services in another town, the forward camp, following a hero, the headers
  ['ledger', `q.hud.open({k: 'ledger', back: 'hallmap'});`],
  ['ledger-today', `q.hud.open({k: 'ledger', back: 'hallmap', tab: 'today'});`],
  ['ledger-season', `q.hud.open({k: 'ledger', back: 'hallmap', tab: 'season'});`],
  // the Guild's Handbook (iq-m5-044): the contents on both pages, and pages of every length
  ['banner', `q.hud.open({k: 'banner', prev: {k: 'guild'}});`],
  ['banner-renamed', `const GN = await import('/src/sim/guildname.js'), LV = await import('/src/sim/livery.js'); GN.renameGuild(q.guild, 'The Lantern Wardens of Highmoor Vale'); LV.setHeraldry(q.guild, 'bordure', 'raven'); q.hud.open({k: 'banner', prev: {k: 'guild'}});`],
  ['handbook-banner', `q.hud.open({k: 'handbook', page: 'banner', back: 'hallmap'});`],
  ['handbook', `q.hud.open({k: 'handbook', back: 'hallmap'});`],
  ['handbook-p2', `q.hud.open({k: 'handbook', back: 'hallmap'}); q.hud.modal.pg = {hb_contents: 1};`],
  ['handbook-play', `q.hud.open({k: 'handbook', page: 'play', back: 'hallmap'});`],
  ['handbook-group', `q.hud.open({k: 'handbook', grp: 'world', back: 'hallmap'});`],      // a group of the contents (iq-m5-334p)
  ['handbook-group-guild', `q.hud.open({k: 'handbook', grp: 'guild', back: 'hallmap'});`],
  ['handbook-skills', `q.hud.open({k: 'handbook', page: 'skills', back: 'realm'});`],
  ['handbook-vault', `q.hud.open({k: 'handbook', page: 'vault', back: 'hallmap'});`],
  ['handbook-endgame', `q.hud.open({k: 'handbook', page: 'endgame', back: 'hallmap'});`],
  ['guild-couriers', `q.hud.open({k: 'couriers', prev: {k: 'guild'}});`],      // COURIERS opens on ORDER: what is worth getting, by need (14 Dec)
  ['couriers-towns', `q.hud.open({k: 'couriers', tab: 'towns', prev: {k: 'guild'}});`],      // COURIERS, tab BY TOWN
  ['guild-household', `const G = q.guild, H = await import('/src/sim/household.js'); G.realm.rank = 'C'; G.realm.renown = 16000; for (const r of ['barracks', 'tavern', 'infirmary', 'forge', 'archive', 'maproom', 'chapel', 'yard']) G.rooms[r] = 2; G.gold = 20000; G.charter.stewardBuilds = true;
    for (const r of H.ROLE_ORDER) for (let i = H.countOf(G, r); i < H.wantOf(G, r); i++) H.hireHelper(G, r, 'steward'); q.advance(75*20); q.hud.open({k: 'household', prev: {k: 'guild'}}); q.hud.note = null;`],
  ['guild-household-hands', `q.guild.charter.stewardBuilds = false; q.hud.open({k: 'household', prev: {k: 'guild'}});`],
  ['guild-household-tip', `q.guild.charter.stewardBuilds = true; q.hud.open({k: 'household', prev: {k: 'guild'}}); q.hud.modal.tip = 'scout';`],
  ['highmoor', `const G = q.guild, R = G.realm, M = await import('/src/sim/realm.js'), I = await import('/src/sim/items.js'), rng = (await import('/src/sim/rng.js')).rng; q.run.result = q.run.result || null;
    for (const [n, h] of Object.entries(G.heroes)){ h.lv = 24; h.gear = I.starterKit(rng(n.length*7), h.cls, 24); } R.renown = 16000; R.rank = 'C'; G.rooms.maproom = 3; G.rooms.barracks = 3; M.chart(G); G.gold = 9000;
    const L = (await import('/src/sim/life.js')).fixLife(G); L.places.highmoor = Object.assign(L.places.highmoor || {}, {visits: 1, regard: 5, price: 1, fest: -1, last: 0, name: 'Highmoor'});
    const party = (G.company.members || Object.keys(G.heroes).slice(0, 4)).slice(); G.heroes[party[2]].injuredUntil = G.clock + 900; R.trip = {phase: 'home', place: 'highmoor', party: party.filter((n, i) => i !== 2), carry: [party[2]], stand: {}, arrived: G.clock, readyAt: G.clock + 40*75, why: 'stays in Highmoor', events: [], mods: {}};
    R.next = null; R.campAsk = null; q.advance(80); q.advance(80); q.hud.open({k: 'town', place: 'highmoor'}); await new Promise(r => setTimeout(r, 2500));`],
  ['svcs-person', `q.hud.open({k: 'svcs', place: 'highmoor', via: 'person', back: 'town'});`],
  ['svc-tavern', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'tavern', via: 'person', back: 'town'});`],
  // the keepers (iq-m5-115, joined with the quest rework at iq-m5-120): a keeper of the view's own in person, a town keeper's tap to the talk card, away (greyed, with why)
  ['keeper', `const g = q.guild, T = g.realm.trip; if (T){ T.phase = 'home'; T.place = 'town'; } q.hud.open({k: 'keeper', place: 'town', info: {pid: null, name: 'Edda Marsh', title: 'keeper of the tale room', svc: 'taleroom', bname: 'The tale room'}, back: 'town'});`],
  ['keeper-talk', `const g = q.guild, T = g.realm.trip; if (T){ T.phase = 'home'; T.place = 'town'; } const LI = await import('/src/sim/life.js'); const p = LI.population('town').find(p => p.head && p.work === 'tavern'); q.hud.openKeeper('town', {pid: p.id, name: p.name, title: p.role, svc: p.work, bname: 'The Drowned Lantern'});`],      // (in Greywater: a far city would have the Steward pitch a forward camp, and its note sit on later screens)
  ['keeper-away', `const g = q.guild, T = g.realm.trip; if (T){ T.phase = 'home'; T.place = 'hall'; } q.hud.open({k: 'keeper', place: 'reedmarsh', info: {pid: null, name: 'Edda Marsh', title: 'weir-keeper', svc: 'weirs', bname: 'The eel weirs'}, back: 'town'});`],
  ['svc-market', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'market', via: 'person', back: 'town'});`],
  ['svc-market-card', `const S = await import('/src/sim/services.js'), it = S.shelf(q.guild, 'highmoor', 'market')[0]; if (it){ q.hud.modal.sel = it.uid; q.hud.modal.card = it.uid; } await new Promise(r => setTimeout(r, 300));`],      // a piece's card from a shop, its verdict and BUY at the foot (14 Dec)
  ['svc-armoury', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'armoury', via: 'person', back: 'town'});`],
  ['svc-temple', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'temple', via: 'person', back: 'town'});`],
  ['svc-smithy', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'smithy', via: 'person', back: 'town'});`],
  ['svc-board', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'board', via: 'person', back: 'town'});`],
  // the fitters' shop and its pick (iq-m5-216): the building's sheet with CHOOSE THE PIECE, then the pick itself, with a
  // piece already fitted and the player's own pick among them
  ['fitter-bld', `q.hud.open({k: 'building', place: 'highmoor', service: 'fitter', back: 'town'});`],
  ['fitpick', `const G = q.guild, M = (G.realm.trip && G.realm.trip.party) || G.company.members; const h0 = G.heroes[M[1]]; if (h0 && h0.gear && h0.gear.chest) h0.gear.chest.fit = {k: 'frost', place: 'hrimgard', day: 1};
    const h1 = G.heroes[M[2]]; G.realm.wayfare = G.realm.wayfare || {}; if (h1 && h1.gear && h1.gear.gloves) G.realm.wayfare.fitFor = {hero: M[2], slot: 'gloves', place: 'highmoor'};
    q.hud.open({k: 'building', place: 'highmoor', service: 'fitter', back: 'town'}); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); q.hud.open({k: 'fitpick', place: 'highmoor', prev: q.hud.modal});`],      // (opened over the shop's sheet as drawn, as CHOOSE THE PIECE does)
  ['svc-apothecary', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'apothecary', via: 'person', back: 'town'});`],
  ['svc-jeweller', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'jeweller', via: 'person', back: 'town'});`],
  ['svc-library', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'library', via: 'person', back: 'town'});`],
  ['svc-stables', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'stables', via: 'person', back: 'town'});`],
  ['svc-tradepost', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'tradepost', via: 'person', back: 'town'});`],
  ['camp-ask', `q.hud.open({k: 'town', place: 'highmoor'}); await new Promise(r => setTimeout(r, 300));`],
  ['camp-ask-realm', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 400));`],
  ['follow', `q.hud.open({k: 'town', place: 'highmoor'}); q.hud.onFollow(q.guild.realm.trip.party[1]); await new Promise(r => setTimeout(r, 1500));`],
  ['camp-scene', `q.hud.onFollow(null); q.hud.onCampAnswer(true); q.advance(80); q.advance(80); const C = q.guild.realm.camp, T = q.guild.realm.trip; if (C) Object.assign(T, {place: C.id, arrived: q.guild.clock, readyAt: q.guild.clock + 20*75}); q.advance(80); q.hud.open({k: 'camp', back: 'realm'}); await new Promise(r => setTimeout(r, 1500));`],
  ['camp-guard', `q.hud.onNpc && q.hud.onNpc('guard1'); await new Promise(r => setTimeout(r, 300));`],      /* (iq-m5-323: the forward camp's guard tapped, their card) */
  ['camp-stash', `const C = q.guild.realm.camp; if (C) C.stash.push(Object.assign({}, q.guild.stash[0] || Object.values(q.guild.heroes)[0].gear.weapon, {uid: 'ctest'})); q.hud.open({k: 'campstash', back: 'camp'});`],
  ['camp-realm', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 600));`],
  ['courier-svcs', `Object.assign(q.guild.realm.trip, {place: 'hall'}); q.hud.basket = null; q.hud.open({k: 'svcs', place: 'highmoor', via: 'courier', back: 'hallmap'});`],
  ['courier-svcs-open', `Object.assign(q.guild.realm.trip, {place: 'hall'}); q.hud.open({k: 'svcs', place: 'highmoor', via: 'courier', back: 'hallmap', open: 'market'});`],      // a service opened in place, its offers to ADD (14 Dec)
  ['courier-tavern', `q.hud.open({k: 'svc', place: 'highmoor', svc: 'tavern', via: 'courier', back: 'hallmap'}); const S = await import('/src/sim/services.js'); const r = S.recruitsAt(q.guild, 'highmoor', 'tavern')[0]; if (r) q.hud.basket = {lines: [{place: 'highmoor', k: 'recruit', svc: 'tavern', key: r.key, name: r.name, rec: r}]};`],
  ['courier-basket', `const S = await import('/src/sim/services.js'); const it = S.shelf(q.guild, 'highmoor', 'market')[0]; q.hud.basket = q.hud.basket || {lines: []}; if (it) q.hud.basket.lines.push({place: 'highmoor', k: 'item', svc: 'market', uid: it.uid, name: it.name}); q.hud.basket.lines.push({place: 'highmoor', k: 'draughts', n: 4}); q.hud.open({k: 'svcs', place: 'highmoor', via: 'courier', back: 'hallmap'});`],
  ['courier-basket-order', `q.hud.open({k: 'couriers', tab: 'order', prev: {k: 'guild'}});`],      // the same basket at the foot of ORDER, with SEND
  ['courier-sent', `const C = await import('/src/sim/couriers.js'); C.sendCourier(q.guild, 'highmoor', q.hud.basket.lines.filter(l => l.place === 'highmoor'), 'you'); q.hud.basket = null; q.advance(75*10); q.hud.open({k: 'couriers', prev: {k: 'guild'}});`],
  ['town-hero', `q.hud.open({k: 'town', place: 'highmoor'}); const n = q.guild.realm.trip.party[1]; q.hud.onFollow(n); await new Promise(r => setTimeout(r, 1500)); q.hud.peek = {name: n}; await new Promise(r => setTimeout(r, 400));`],      // a hero tapped in a town: followed, with their card (iq-m5-424)
  ['follow-hall', `q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 600)); const w = [...q.hall.walkers.values()].find(z => typeof z.id === 'string' && z.id.startsWith('h_')); if (w) q.hud.onFollow(w.name); await new Promise(r => setTimeout(r, 800));`],
  // iq-m5-045: the Treasury, part I (its sheet, a town's works in person and by letter, the auction, the Games, commissions, the crusade fund)
  ['treasury', `const G = q.guild, FO = await import('/src/sim/forge.js'), WK = await import('/src/sim/works.js'), CH = await import('/src/sim/chapter.js'), GA = await import('/src/sim/games.js'), CU = await import('/src/sim/cult.js'), TO = await import('/src/sim/town.js');
    G.realm.rank = 'A'; G.realm.renown = 260000; G.gold = 2500000; (await import('/src/sim/ledger.js')).books(G).bal = G.gold; FO.fixForge(G).masters = ['hulda', 'brannoch', 'odo', 'ysolde']; G.rooms.chapel = 3; G.charter.stewardBuilds = false;
    const L = G.life.places; for (const id of ['town', 'highmoor', 'saltmere', 'millbrook', 'reedmarsh', 'cinderhold']) L[id] = Object.assign({visits: 3, regard: 20, price: 1, fest: -1, last: -1}, L[id] || {});
    const hs = Object.keys(G.heroes); G.heroes[hs[0]].scars = ['scar_haunted', 'scar_touched']; G.heroes[hs[1]].scars = ['scar_jaw'];
    WK.fundWork(G, 'town', 'gatehouse', 'you'); WK.afterRaid(G, 'millbrook'); WK.afterRaid(G, 'cinderhold'); WK.fundWork(G, 'cinderhold', 'rebuild', 'you'); CH.buyChapter(G, 'saltmere', 'you'); CH.buyChapter(G, 'highmoor', 'you');
    FO.orderCommission(G, 'hulda', hs[0], 'weapon', 'you'); GA.hostGames(G, 'highmoor', 'you'); CU.giveCrusade(G, 40000, 'you'); TO.beginScarCare(G, hs[1], 'scar_jaw', 'hall', 'you');
    for (let k = 0; k < 3; k++) q.advance(75); const AU = await import('/src/sim/auction.js'); for (const lot of AU.lotsFor(G)) AU.setBid(G, lot.id, lot.reserve*2, 'you'); q.hud.open({k: 'treasury', back: 'hallmap'}); q.hud.note = null;`],
  // iq-m5-046: Treasury II, with something under way in every item, then each tab and its pages
  ['treasury-ii', `const G = q.guild, V = await import('/src/sim/villages.js'), RD = await import('/src/sim/roads.js'), MO = await import('/src/sim/monuments.js'), WI = await import('/src/sim/wings.js'), ES = await import('/src/sim/estates.js'), LV = await import('/src/sim/livery.js'),
    TR = await import('/src/sim/trainers.js'), SQ = await import('/src/sim/squires.js'), SC = await import('/src/sim/scholars.js'), VE = await import('/src/sim/ventures.js'), HUB = await import('/src/sim/treasuryhub.js'), WS = await import('/src/sim/wishes.js'), CO = await import('/src/sim/company.js');
    G.realm.dyn.raids = (G.realm.dyn.raids || []).concat([{day: 1, place: 'saltmere', held: true}]); G.realm.houses.rep.varrow = 1000; G.realm.houses.rep.morrandt = 1000; G.realm.houses.titles = {morrandt: 2};
    const used = RD.usedStretches(G), C = CO.fixCompany(G).members; V.foundVillage(G, 0, null, 'you'); RD.fundRoad(G, used[0].id, 'pave', 'you'); MO.fundMonument(G, 'saltmere', 'you'); MO.fundMemorial(G, 'you'); WI.buildWing(G, 'library', 'you');
    ES.buyEstate(G, 'town', 'farm', 'you'); LV.setColours(G, 'crimson', 'you'); LV.buyDecor(G, 'lanes', 'you'); TR.hireTrainer(G, G.heroes[C[0]].cls, 'you'); SQ.takeSquire(G, C[0], 'you'); SC.orderStudy(G, 'undead', 'you'); VE.backVenture(G, 0, 'large', 'you'); HUB.doPatron(G, 'varrow', 'gift', 'you');
    const d = Math.floor(G.clock/1800) + 1; WS.fixWishes(G).push({id: C[1] + ':a', hero: C[1], kind: 'house', day: d, until: d + 30, cost: WS.wishCost(G, 'house'), state: 'open'}, {id: C[2] + ':a', hero: C[2], kind: 'nephew', day: d, until: d + 30, cost: WS.wishCost(G, 'nephew'), state: 'open'});
    q.advance(75); q.hud.open({k: 'treasury', back: 'hallmap'}); q.hud.note = null;`],
  ...['world', 'company', 'holdings', 'power'].flatMap(t => [0, 1, 2].map(p => [`treasury-${t}-${p + 1}`, `q.hud.open({k: 'treasury', tab: '${t}', back: 'hallmap', pg: {treasury_${t}: ${p}}});`])),
  ['treasury-books', `q.hud.open({k: 'treasury', tab: 'books', back: 'hallmap'});`],
  // iq-m5-335a: the Treasury in the shared menu pattern: each item's page (its cards and buttons) from its row
  ...Object.entries({world: ['works', 'rebuild', 'village', 'roads', 'monument'], company: ['scar', 'wish', 'trainer', 'squire'], holdings: ['chapter', 'wings', 'estates', 'livery'], power: ['patron', 'scholars', 'ventures']})
    .flatMap(([t, L]) => L.map(k => [`treasury-item-${k}`, `q.hud.open({k: 'treasury', tab: '${t}', back: 'hallmap', pop: '${k}'});`])),
  ['works-saltmere-statue', `q.hud.open({k: 'works', place: 'saltmere', back: 'hallmap'});`],
  ['guild-treasury', `q.hud.open({k: 'guild'});`],
  ['works-town', `q.hud.open({k: 'works', place: 'town', back: 'hallmap'});`],
  ['works-highmoor', `q.hud.open({k: 'works', place: 'highmoor', back: 'hallmap'});`],
  ['works-millbrook', `q.hud.open({k: 'works', place: 'millbrook', back: 'hallmap'});`],
  ['works-cinderhold', `q.hud.open({k: 'works', place: 'cinderhold', back: 'hallmap'});`],
  ['auction', `q.hud.open({k: 'auction', back: 'hallmap'});`],
    ['tourney-events', `q.hud.open({k: 'tourney', back: 'hallmap'});`],      // the Games folded into the Tourney: its archery and melee (the menu merges of 15 Dec)
  ['commission', `q.hud.open({k: 'commission', back: 'hallmap'});`],
  ['houses-crusade', `q.hud.open({k: 'houses', back: 'hallmap'});`],
  ['header-dungeon', `q.hud.onFollow(null); q.testRun({seed: 4242, site: 'palewatch'}); q.step(40); q.hud.modal = null;`],
  ['dungeon-master', `q.hud.onFollow(null); q.testRun({seed: 4242, site: 'millers'}); q.step(40); q.hud.modal = null; q.hud.toast = null; q.run.level = 13; q.run.bossName = 'Ashzul the Bone Lord';`],      // the master's name read whole on the dungeon's card (iq-m5-289)
  ['dungeon-master-long', `q.hud.onFollow(null); q.testRun({seed: 4242, site: 'millers'}); q.step(40); q.hud.modal = null; q.hud.toast = null; q.run.level = 34; q.run.bossName = 'Ashzul the Old Bear of the Barrows';`],
  ['dungeon-camp', `q.hud.onFollow(null); q.testRun({seed: 4242, site: 'palewatch'}); q.step(400); q.run.awake = 99999; let k = 0; while (!(q.run.busy && q.run.busy.kind === 'night' && q.run.busy.phase === 'sleep') && !q.run.result && k++ < 600) q.step(10); q.hud.modal = null;`],      // a night's camp inside the dungeon: the card's line and the banner (iq-m5-130)
  ['save-offline-last', `q.hud.open({k: 'realm', co: true}); q.cloud.overlay = null; q.cloud._was = q.cloud._was || {mode: q.cloud.mode, user: q.cloud.user}; q.cloud.mode = 'google'; q.cloud.user = {email: 'someone@example.com', isAnonymous: false}; q.cloud.status = 'OFFLINE'; q.cloud.landedAt = Date.now() - (13*60 + 47)*60000;`],      // (the save light's line with when the cloud last took a save, iq-m5-331)
  ['save-retry-last', `q.cloud.status = 'RETRYING'; q.cloud.inflight = null; q.cloud.lastErr = {code: 'deadline-exceeded', at: Date.now(), kind: 'push'}; q.cloud.landedAt = Date.now() - (23*60 + 59)*60000;`],
  ['save-none-yet', `q.cloud.status = 'OFFLINE'; q.cloud.landedAt = 0; q.cloud.heardAt = 0;`],
  ['save-back', `const W = q.cloud._was || {}; q.cloud.mode = W.mode; q.cloud.user = W.user; q.cloud.status = 'SAVED'; q.cloud.lastErr = null; q.cloud._was = null; await new Promise(r => { const t0 = performance.now(), f = () => q.start && (q.start.on || q.start.fadeIn > 0) && performance.now() - t0 < 20000 ? setTimeout(f, 50) : r(); f(); });`],      // (431: signed in with no save kept, the states above hold the start page up; it closes here, dark for a moment as it goes, and the next page was read in that moment)
  ['conflict', `q.run.result = null; q.cloud.overlay = {kind: 'conflict', local: {seed: 1, ticks: 9000, at: Date.now() - 3600e3}, remote: {seed: 2, ticks: 30000, at: Date.now() - 86400e3*3}};`],
  ['elsewhere', `q.cloud.overlay = {kind: 'elsewhere'};`],
  // the tab bar (iq-m5-172, the UI redesign's A1: COMPANY · HEROES · MAP · HALL · GUILD): COMPANY in the dungeon, on the
  // road, at the hall and in its town; a town browsed from the map; HEROES and its STASH, TAVERN and RELICS; MAP; HALL
  // with its card, BUILD and the Trophy hall; GUILD
  ['tab-company-dungeon', `q.cloud.overlay = null; q.hud.tabTo('company'); await new Promise(r => setTimeout(r, 600));`],
  ['settings', `q.hud.note = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'settings', prev: q.hud.modal});`],      // (iq-m5-203)
  ...[1, 2].map(n => [`settings-${n + 1}`, `q.hud.note = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'settings', prev: q.hud.modal, pg: {settings: ${n}}});`]),      // its other pages (iq-m5-420: the sound's volumes; past the last is the last)
  ['changelog', `q.hud.note = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'settings', prev: q.hud.modal}); q.hud.open({k: 'changelog', prev: q.hud.modal});`],      // WHAT'S NEW (iq-m5-315)
  ['tab-heroes', `q.hud.note = null; q.hud.tabTo('heroes');`],
  ['tab-heroes-stash', `q.hud.note = null; q.hud.open({k: 'stash', page: 0}); q.hud.sel = null;`],
  ['tab-heroes-tavern', `q.hud.open({k: 'recruits'});`],
  ['tab-heroes-relics', `q.hud.open({k: 'relics'});`],
  ['tab-map', `q.hud.tabTo('map'); q.realm.cam = [600, 500]; q.realm.follow = false; await new Promise(r => setTimeout(r, 900));`],
  ['tab-hall', `q.hud.tabTo('hall'); await new Promise(r => setTimeout(r, 1500));`],
  ['tab-hall-build', `q.hud.open({k: 'build', back: 'hallmap'});`],
  ['tab-hall-trophies', `q.hud.open({k: 'room', id: 'trophy', back: 'hallmap'});`],
  ['tab-guild', `q.hud.tabTo('guild');`],
  ['tab-company-road', `const G = q.guild, RE = await import('/src/sim/realm.js'), CO = await import('/src/sim/company.js'), s = RE.SITES.find(z => !RE.blocked(G, z) && z.id !== 'sexton') || RE.SITES[0], path = CO.pathBetween('hall', s.id, G);
    window.__tripWas = window.__tripWas || JSON.stringify(G.realm.trip); G.realm.trip = {phase: 'out', kind: 'contract', site: s.id, party: G.company.members.slice(), carry: [], stand: {}, start: G.clock - 75, end: G.clock + 75*Math.max(3, CO.legHours(G, path)), events: [], mods: {}, path, legs: path.legs || null, seed: 1};
    q.hud.tabTo('company'); await new Promise(r => setTimeout(r, 2200));`],
  ['tab-company-hall', `const G = q.guild; G.realm.trip = {phase: 'home', place: 'hall', party: G.company.members.slice(), carry: [], stand: {}, start: G.clock - 3000, arrived: G.clock, readyAt: G.clock + 20*75, events: [], mods: {}, why: 'rests at the hall'}; q.hud.tabTo('company'); await new Promise(r => setTimeout(r, 1500));`],
  ['town-away', `q.hud.open({k: 'town'}); await new Promise(r => { let n = 0; const f = () => q.townReady('town') || n++ > 600 ? r() : setTimeout(f, 100); f(); }); await new Promise(r => setTimeout(r, 800));`],
  ['tab-company-town', `const G = q.guild; G.realm.trip = {phase: 'home', place: 'town', party: G.company.members.slice(), carry: [], stand: {}, start: G.clock - 3000, arrived: G.clock, readyAt: G.clock + 20*75, events: [], mods: {}, why: 'rests at the Drowned Lantern'}; q.hud.tabTo('company'); await new Promise(r => { let n = 0; const f = () => q.townReady('town') || n++ > 600 ? r() : setTimeout(f, 100); f(); }); await new Promise(r => setTimeout(r, 1200));`],
  ['tab-company-town-quests', `q.hud.open({k: 'quests', place: 'town', back: 'town'});`],
  ['tab-company-back', `if (window.__tripWas){ q.guild.realm.trip = JSON.parse(window.__tripWas); window.__tripWas = null; } q.hud.open({k: 'realm'});`],
  // the start page (iq-m5-088): each backdrop with its card, the bar part way, the account's card, a new guild, a long place name
  ['start-dawn', `q.startTest({info: {scene: 'dawn', stage: 2}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-night', `q.startTest({info: {scene: 'night', stage: 1}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-lair', `q.startTest({info: {scene: 'lair', stage: 1, where: 'The Company is inside the Greywater Catacombs.'}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-road', `q.startTest({info: {scene: 'road', stage: 3, where: 'The Company camps by the road to the forward camp outside Highmoor.', at: Date.now() - 3*86400e3}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-road-night', `q.startTest({info: {scene: 'waynight', stage: 3, where: 'The Company is on the road to the forward camp outside Highmoor.', at: Date.now() - 3*86400e3}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-siege', `q.startTest({info: {scene: 'siege', stage: 2, where: 'The Company is at the hall.'}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-beast', `q.startTest({info: {scene: 'beast', stage: 2, where: 'The Company is on the road to the Bell on Whitecrown.'}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-camp', `q.startTest({info: {scene: 'camp', stage: 2, where: 'The Company camps by the road to the forward camp outside Highmoor.'}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-hall-autumn', `q.startTest({info: {scene: 'hall', stage: 2, day: 214}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-hall-ruined', `q.startTest({info: {scene: 'hall', stage: 0, day: 40}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-hall-grand', `q.startTest({info: {scene: 'hall', stage: 3, day: 300}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-loading', `q.startTest({info: {scene: 'dawn', stage: 0}, p: {books: 1, art: 1, hearths: .6, chronicle: 0, cloud: 0}, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-signin', `q.startTest({info: {scene: 'dawn', stage: 1}, ready: true, gate: {mode: 'signedout', error: 'This guild is private. Sign in with the owner account.'}, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-finding', `q.startTest({info: {scene: 'dawn', stage: 1}, ready: true, gate: {mode: 'google', hold: 'finding'}, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],      // (a fresh install waiting for the cloud's guild, iq-m5-331)
  ['start-lost', `q.startTest({info: {scene: 'dawn', stage: 1}, ready: true, gate: {mode: 'error', hold: 'lost'}, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-offline', `q.startTest({info: {scene: 'dawn', stage: 1}, ready: true, gate: {mode: 'error'}, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-new', `q.startTest({info: {scene: 'dawn', stage: 0, fresh: true}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-longname', `q.guild.name = 'The Lantern Wardens of Highmoor Vale'; q.startTest({info: {scene: 'dawn', stage: 3}, ready: true, t: 3}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-saves', `q.startTest({info: {scene: 'dawn', stage: 2, fresh: false}, ready: true, t: 3, saves: {other: {name: 'The Lantern Wardens of Highmoor Vale', rank: 'C', day: 412, heroes: 31, gold: 48210, at: Date.now() - 86400e3}}}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-saves-new', `q.startTest({info: {scene: 'dawn', stage: 0, fresh: true}, ready: true, t: 3, saves: {other: {name: 'The Lantern Wardens of Highmoor Vale', rank: 'C', day: 412, heroes: 31, gold: 48210, at: Date.now() - 86400e3}}}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-ask-new', `q.startTest({info: {scene: 'dawn', stage: 2, fresh: false}, ready: true, t: 3, saves: {other: {name: 'The Lantern Wardens of Highmoor Vale', rank: 'C', day: 412, heroes: 31, gold: 48210, at: Date.now() - 86400e3}}, ask: {kind: 'new', held: 1.1}}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-ask-wipe', `q.startTest({info: {scene: 'dawn', stage: 2, fresh: false}, ready: true, t: 3, saves: {other: {name: 'The Lantern Wardens of Highmoor Vale', rank: 'C', day: 412, heroes: 31, gold: 48210, at: Date.now() - 86400e3}}, ask: {kind: 'new', held: .6, second: true}}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-ask-switch', `q.startTest({info: {scene: 'night', stage: 2, fresh: false}, ready: true, t: 3, saves: {other: {name: 'The Lantern Wardens of Highmoor Vale', rank: 'C', day: 412, heroes: 31, gold: 48210, at: Date.now() - 86400e3}}, ask: {kind: 'switch', err: 'Nothing was changed: connect to the internet first, so your account can keep both guilds.'}}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-ask-busy', `q.startTest({info: {scene: 'dawn', stage: 2, fresh: false}, ready: true, t: 3, saves: {}, ask: {kind: 'new', busy: true}}); await new Promise(r => { const f = () => (q.start.sc && !q.start.pend && !q.start.prev) ? r() : setTimeout(f, 50); f(); });`],
  ['start-closed', `q.startTest(null); q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 400));`],
  // epic journeys (iq-m5-187): Osric's card, the quest book's entry, a trek's scene with its stage line, the stage's card at a
  // haven, THE WAY SO FAR, the chip while it waits, the master's card
  ['epic-ask', `q.hud.modal = null; q.hud.showResult = null; await q.testEpic('karrow', {ask: true}); q.hud.open({k: 'realm', co: true}); await new Promise(r => setTimeout(r, 1500));`],
  ['epic-quest', `q.guild.realm.epics.ask = null; q.hud.open({k: 'quest', key: 'epic:karrow', back: 'realm'});`],
  ['epic-trek', `q.hud.open({k: 'realm', co: true}); await q.testEpic('karrow'); for (let i = 0; i < 6 && !q.epic; i++) q.advance(40); q.hud.companyView(); await new Promise(r => setTimeout(r, 4000));`],
  ['epic-way', `q.hud.open({k: 'epic', back: null});`],
  ['epic-haven', `q.hud.modal = null; await q.epicSkip('lamproom'); q.advance(5); q.hud.companyView(); await new Promise(r => setTimeout(r, 2500)); const O = q.epic; if (O){ O.queue = [{k: 'card', card: 'stop'}]; O.cur = null; } q.advance(5); q.hud.companyView(); await new Promise(r => setTimeout(r, 800));`],
  ['epic-waits', `const O = q.epic; if (O && O.cur && O.cur.k === 'card') O.cur.answer = 'on'; q.hud.open({k: 'realm', co: true}); await new Promise(r => setTimeout(r, 800));`],
  ['epic-lair', `q.hud.companyView(); await q.epicSkip('gnawer'); q.advance(5); q.hud.companyView(); await new Promise(r => setTimeout(r, 1500)); const O = q.epic; if (O && O.cur && O.cur.k === 'scene') O.cur.at -= 9999; q.advance(5); q.hud.companyView(); await new Promise(r => setTimeout(r, 800));`],
  // the makers' halls (iq-m5-219): Larkspire reached, the counters open in person and by the runner, a choice card on the Greenway
  ['makers', `const G = q.guild; G.realm.epics.reached = Object.assign({}, G.realm.epics.reached, {larkspire: 1}); G.realm.epics.done = Object.assign({}, G.realm.epics.done, {greenway: 1}); G.life.places.larkspire = Object.assign({regard: 40}, G.life.places.larkspire); q.hud.open({k: 'makers', back: null});`],
  ['epic-end', `const G = q.guild; G.realm.epics.on = null; G.realm.trip = {phase: 'home', place: 'hrimgard', party: G.company.members.slice(), carry: [], readyAt: G.clock, restUntil: G.clock}; q.hud.watchScene = false; q.hud.open({k: 'realm'});`],
  // the chronicle's three lines (iq-m5-215, the rules ledger's ui28 gap): a busy fight, the log full of long lines; the
  // ticker draws three lines at most, each in full (checked below as "chronicle:")
  ['chronicle-busy', `q.hud.modal = null; q.hud.showResult = null; q.testRun({seed: 4251, site: 'palewatch'}); q.step(40); q.hud.modal = null; q.hud.toast = null; const r = q.run, N = r.heroes.map(h => h.name);
    for (let i = 0; i < 14; i++) r.log.push({t: r.t, kind: ['bad', 'gold', 'warn', 'info'][i % 4], text: i % 3 ? N[i % N.length] + ' strikes the Bone Warden for 1,240 and the blow echoes down the long hall of the barrow, where the old kings lie' : N[i % N.length] + ' is down!'}); await new Promise(z => setTimeout(z, 300));`],
  // the great beasts' cards (iq-m5-277): the hunt offered over the realm map and in a town, and a giant beyond a lair;
  // cleared after, so nothing later sees them
  ['beast-card', `q.hud.modal = null; q.run = null; const G = q.guild, B = await import('/src/sim/beasts.js'), was = G.realm.rank; G.realm.campAsk = null; G.realm.rank = 'D'; const S = B.fixBeasts(G); S.next = 0; for (let k = 0; k < 5 && !B.liveBeasts(G).length; k++) B.beastsDay(G); G.realm.rank = was;
    const b = B.liveBeasts(G)[0]; if (b) S.ask = {id: b.id, at: G.clock, until: G.clock + 1e9, hours: 14, def: 'squads', why: 'with squads beside it the Company can bring it down (level 34 against about 36)', from: 'hall'}; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 500));`],
  ['beast-card-town', `q.hud.open({k: 'town', place: 'highmoor'}); await new Promise(r => setTimeout(r, 400));`],
  ['giant-card', `const G = q.guild, B = await import('/src/sim/beasts.js'), RE = await import('/src/sim/realm.js'), S = B.fixBeasts(G), site = RE.SITES.find(s => s.grade >= 5) || RE.SITES[0]; S.ask = null;
    S.giant = {site: site.id, at: G.clock, until: G.clock + 1e9, fam: 'undead', name: 'The Ossuary Colossus', lv: 50, def: 'squads', friend: null, answer: null}; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 500));`],
  // the beasts made usable (iq-m5-330): the HUNTS board with a fight to watch again, and a beast's card with its actions
  ['hunts-board', `const G = q.guild, B = await import('/src/sim/beasts.js'), H = await import('/src/sim/hunts.js'), S = B.fixBeasts(G); S.giant = null; S.ask = null; const b = B.liveBeasts(G)[0]; if (b) H.noteBoss(G, {k: 'beast', won: true, names: G.company.members.slice(), beast: b.kind, tier: 'elder', where: 'Thornby'}); q.hud.open({k: 'hunts'});`],
  ['hunts-card', `const G = q.guild, B = await import('/src/sim/beasts.js'), b = B.liveBeasts(G)[0]; if (b) q.hud.open({k: 'group', unit: {k: 'beast', id: b.id}, back: 'realm'});`],
  // HUNTS from the realm card (iq-m5-335g): the chip with its dot, the sheet in the shared pattern, PAST unfolded
  ['hunts-chip', `const G = q.guild, B = await import('/src/sim/beasts.js'), TG = await import('/src/sim/together.js'), RE = await import('/src/sim/realm.js'), BD = await import('/src/sim/beastdata.js'), S = B.fixBeasts(G); S.ask = null; S.giant = null; S.hunt = null;
    if (!B.liveBeasts(G).filter(b => b.id !== 991).length){ const was = G.realm.rank; G.realm.rank = 'D'; S.next = 0; for (let k = 0; k < 8 && !B.liveBeasts(G).length; k++) B.beastsDay(G); G.realm.rank = was; }
    const T = TG.fixTogether(G), r0 = G.realm.rivals.list.find(z => z.alive && !z.cult && z.heroes.length >= 4), k0 = (B.liveBeasts(G).find(z => z.id !== 991) || {}).kind, k1 = Object.keys(BD.KINDS).find(k => BD.KINDS[k].tier === 'lesser' && k !== k0);
    S.list = S.list.filter(b => b.id !== 991); S.list.push({id: 991, kind: k1, tier: 'lesser', born: 1, region: 'gloamfen', since: 1, stay: 14, next: 9, phase: 'roam', near: 'reedmarsh', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], learned: 1, answer: 'shot', remember: 0, tries: 1, passed: true, offered: 0, claim: 950});
    T.room = (T.room || []).filter(z => z.n !== 950); T.room.push({n: 950, k: 'hunt', host: r0.id, name: r0.name, col: r0.banner.cols[0], beast: 991, kind: k1, at: 'reedmarsh', sets: G.clock + 30*RE.HOUR, grade: 4, lv: 36, heroes: TG.allyParty(G, r0, 4), ours: {company: false, squads: [], sent: []}});
    q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 500));`],
  ['hunts-sheet', `q.hud.open({k: 'hunts', back: 'realm'}); await new Promise(r => setTimeout(r, 300));`],
  ['hunts-past', `const H = await import('/src/sim/hunts.js'), B = await import('/src/sim/beasts.js'), G = q.guild, b = B.liveBeasts(G)[0]; if (b) for (const won of [true, false, true]) H.noteBoss(G, {k: 'beast', won, names: G.company.members.slice(), beast: b.kind, tier: 'lesser', where: 'Thornby'}); q.hud.open({k: 'hunts', back: 'realm'}); q.hud.modal.hpast = true; await new Promise(r => setTimeout(r, 300));`],
  // a great beast's fight's closing card with its ranking (iq-m5-289): the five who did most harm, the best healer
  ['beast-rank', `q.hud.open({k: 'realm'}); const t = await q.testBeast('thornback', null, null, 8); await new Promise(r => setTimeout(r, 800)); q.advance(t - .5); await new Promise(r => setTimeout(r, 800)); q.advance(.5); await new Promise(r => setTimeout(r, 2600)); q.hud.note = null;`],      // (14 Dec: a raid's note the clock brought meanwhile is not the ranking card's layout)
  ['beast-cards-cleared', `const S = q.guild.realm.beasts; if (S){ S.ask = null; S.giant = null; S.list = []; S.next = 1e9; S.hunt = null; } q.hud.open({k: 'realm'});`],
  // monsters at the hall (iq-m5-432): a great beast coming for the gate and its card over the map and a town, its own card on
  // the map, a dungeon stirring, a horde fought in the living hall, a wrecked room; then all of it put away
  ['gate-card', `const G = q.guild, B = await import('/src/sim/beasts.js'), GB = await import('/src/sim/gatebeast.js'), V = await import('/src/sim/vault.js'), RE = await import('/src/sim/realm.js'), S = B.fixBeasts(G), R = V.fixVault(G); R.live = null; R.plan = null; R.protectUntil = 0; S.ask = null; S.giant = null; S.hunt = null;
    const b = {id: 992, kind: 'thornback', tier: 'lesser', born: 1, region: 'gloamfen', since: 1, stay: 14, next: 1e6, phase: 'roam', near: 'reedmarsh', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], learned: 0, remember: 0, tries: 0, offered: 1}; S.list = [b]; const P = GB.gateMarch(G, b); P.at = G.clock + 6*RE.DAY; delete P.ask.ans;
    q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 1200)); q.hud.note = null;`],
  ['gate-card-town', `q.hud.open({k: 'town', place: 'highmoor'}); await new Promise(r => { let n = 0; const f = () => q.townReady('highmoor') || n++ > 600 ? r() : setTimeout(f, 100); f(); }); await new Promise(z => setTimeout(z, 800));`],
  ['gate-unit', `const P = q.guild.realm.raids.plan; if (P && P.ask) P.ask.ans = 'stay'; q.hud.open({k: 'group', unit: {k: 'raiders', id: 'mon'}, back: 'realm'}); await new Promise(z => setTimeout(z, 400));`],
  ['stir-site', `const G = q.guild, RE = await import('/src/sim/realm.js'), MR = await import('/src/sim/monraid.js'), s = RE.SITES.find(z => !z.dyn && !z.north && z.grade === 2 && z.node), M = MR.fixMon(G); G.realm.raids.plan = null; G.realm.beasts.list = []; G.realm.sites[s.id] = Object.assign({}, G.realm.sites[s.id], {state: 'charted'}); M.stir = {site: s.id, name: s.name, day: 1, from: G.clock, at: G.clock + 3*RE.DAY}; q.hud.open({k: 'site', id: s.id, back: 'realm'}); await new Promise(z => setTimeout(z, 400));`],
  ['horde-hall', `const G = q.guild, RE = await import('/src/sim/realm.js'), MR = await import('/src/sim/monraid.js'), R = G.realm.raids, s = RE.SITES.find(z => !z.dyn && !z.north && z.grade === 2 && z.node); MR.monMarch(G, s); R.plan.at = G.clock; q.advance(80); q.advance(30); q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 2500)); q.hud.note = null;`],
  ['wreck-room', `const G = q.guild, MR = await import('/src/sim/monraid.js'); G.realm.raids.live = null; G.realm.raids.plan = null; MR.fixMon(G).wreck = {}; MR.wreckRooms(G, ['forge']); q.hud.open({k: 'room', id: 'forge', back: 'hallmap'}); await new Promise(z => setTimeout(z, 600));`],
  // a hall raid lost to a horde (25 Dec, src/sim/lostraid.js): the forge with the masons' bill unpaid, the treasure room with what they dragged off, the dungeon it lies in, the quest book
  ['lost-room', `const G = q.guild, RE = await import('/src/sim/realm.js'), MR = await import('/src/sim/monraid.js'), LR = await import('/src/sim/lostraid.js'), IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), R = G.realm.raids, s = RE.SITES.find(z => !z.dyn && !z.north && z.grade === 2 && z.node), r = RG.rng(11);
    window.__lost = {stash: G.stash, gold: G.gold, renown: G.realm.renown, rooms: Object.assign({}, G.rooms), s: s.id}; R.live = null; R.plan = null; MR.fixMon(G).wreck = {}; G.stash = [0, 1, 2, 3, 4, 5].map(i => IT.makeItem(r, 24, 0, i % 2 ? 'epi' : 'rar')); Object.assign(G.rooms, {forge: 3, infirmary: 2, armoury: 2}); G.gold = 2400;
    G.realm.sites[s.id] = Object.assign({visits: 1, clears: 1}, G.realm.sites[s.id]); const L = {mon: true, harsh: true, site: s.id, name: 'The horde from ' + s.name, by: 'The horde from ' + s.name, cols: ['#c86a4a', '#3a2420'], start: G.clock, horde: {}, inputs: {defenders: []}, result: {won: false, wiped: true, wrecked: ['forge', 'infirmary', 'armoury'], slain: []}}, out = {mon: true, day: RE.dayNo(G), rival: 'mon', by: L.name, won: false, gold: 0, items: [], renown: 0}; MR.settleMon(G, L, out); R.last = out; G.gold = 700; LR.masonsHour(G); G.gold = 2400;
    q.hud.open({k: 'room', id: 'forge', back: 'hallmap'}); await new Promise(z => setTimeout(z, 600));`],
  ['lost-vault', `q.hud.open({k: 'vault', back: 'hallmap'}); await new Promise(z => setTimeout(z, 600));`],
  ['lost-site', `q.hud.open({k: 'site', id: window.__lost.s}); await new Promise(z => setTimeout(z, 600));`],
  ['lost-quest', `const QL = await import('/src/sim/questlog.js'), e = QL.questLog(q.guild).find(z => z.src === 'horde'); q.hud.open(e ? {k: 'quest', key: e.key, prev: {k: 'quests'}} : {k: 'quests'}); await new Promise(z => setTimeout(z, 600));`],
  ['lost-away', `const G = q.guild, K = window.__lost; G.stash = K.stash; G.gold = K.gold; G.realm.renown = K.renown; G.rooms = K.rooms; q.hud.open({k: 'vault', back: 'hallmap'}); await new Promise(z => setTimeout(z, 300));`],
  ['mon-cleared', `const G = q.guild, R = G.realm.raids, S = G.realm.beasts; R.live = null; R.plan = null; R.after = null; R.mon = null; R.protectUntil = 0; delete G.realm.coCall; if (S){ S.ask = null; S.giant = null; S.list = []; S.next = 1e9; S.hunt = null; } q.hud.note = null; q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 1200));`],
  // worst-case content (iq-m5-215, the history audit's recommendation 6): the longest guild, place and hero names, seven-digit
  // gold, the longest weather words, a Company of six, every chip at once; on the narrowest and the widest phones the game is for (WORST: the iPhone 16 Pro and the 17 Pro Max)
  ['worst-setup', `const G = q.guild, RE = await import('/src/sim/realm.js'), TW = await import('/src/sim/town.js'), WX = await import('/src/view/wxmix.js'); q.hud.modal = null; q.hud.showResult = null;
    G.name = 'The Lantern Wardens of Highmoor Vale'; G.gold = 9876543; let d = Math.floor(G.clock/1800) + 1; while (RE.weatherAt(G, d).k !== 'storm' && d < 2000) d++; G.clock = d*1800 + 900; WX.WX_HERE.precip = 1;
    const LONG = ['Wilhelmina Ashcombe', 'Bartholomew Stormhald', 'Evangeline Hollowell', 'Maximilian Varrowmere', 'Seraphina Ashenford', 'Theodoric Brightwater'], base = Object.values(G.heroes)[0];
    LONG.forEach((n, i) => { if (!G.heroes[n]) G.heroes[n] = Object.assign(JSON.parse(JSON.stringify(base)), {cls: ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'bard'][i], lv: 100, duty: 'party', injuredUntil: 0}); }); LONG.forEach(n => { const h = G.heroes[n]; h.sub = ({paladin: 'templar', ranger: 'sharpshooter', mage: 'frostweaver', berserker: 'bloodrager', cleric: 'inquisitor', bard: 'minstrel'})[h.cls]; delete h._lk; });      /* (their paths' widest higher forms in the rows, iq-m5-319) */
    window.__worstWas = window.__worstWas || JSON.stringify({m: G.company.members, p: (G.realm.trip || {}).party}); G.company.members = LONG.slice(); if (G.realm.trip) G.realm.trip.party = LONG.slice();
    G.realm.request = {from: 1, name: 'The Brotherhood of the Ashen Lantern', col: '#7a1e1a', kind: 'lend', until: G.clock + 400, site: 'gannet', gold: 400000, text: 'The Brotherhood of the Ashen Lantern asks to borrow a hero for a day for a run at The Wreck of the Black Gannet. They offer 400,000 gold and owe the guild a favour.'};
    TW.fixTown(G).urgent = {site: 'gannet', until: G.clock + 4000, gold: 12345}; try { q.raidSoon(20); } catch (e) {} q.hud.open({k: 'realm', co: true}); q.realm.cam = null; await new Promise(z => setTimeout(z, 1200)); q.hud.note = null; q.hud.sceneToast = null;`],      // (14 Dec: a note the clock brought meanwhile, a forge's piece finished, is not this layout's, as in the other setups that let time pass)
  ['worst-map', `q.hud.tabTo('map'); await new Promise(z => setTimeout(z, 900));`],
  ['worst-hall', `q.hud.tabTo('hall'); await new Promise(z => setTimeout(z, 1500));`],
  ['worst-town', `q.hud.open({k: 'town', place: 'highmoor'}); await new Promise(r => { let n = 0; const f = () => q.townReady('highmoor') || n++ > 600 ? r() : setTimeout(f, 100); f(); }); await new Promise(z => setTimeout(z, 800));`],
  ['worst-guild', `q.hud.tabTo('guild');`],
  ['worst-roster', `q.hud.tabTo('heroes');`],
  ['worst-hero', `q.hud.open({k: 'ghero', name: 'Bartholomew Stormhald', prev: {k: 'roster'}});`],
  // the run cards (iq-m5-290): a squad's contract, a lent day and a Party Finder run, with the longest names and seven-digit
  // gold, each opened where the player opens it (the feed's line, the Muster board, a hero's page, Since you left)
  ['worst-runcard-squad', `const G = q.guild, RC = await import('/src/sim/runcards.js'), HL = await import('/src/sim/haul.js'), S = RC.fixRuns(G), N = ['Wilhelmina Ashcombe', 'Bartholomew Stormhald', 'Evangeline Hollowell', 'Maximilian Varrowmere'], st = G.stash.slice(0, 7).filter(Boolean);
    if (!G.squads || !G.squads.list || !G.squads.list.length){ G.squads = G.squads || {}; G.squads.list = [{id: 9001, name: 'The Lantern Wardens of the Ashen Vale', cols: ['#2a4a7a', '#e8d070'], leader: N[0], members: N.slice(), record: {won: 12, lost: 3, gold: 9876543, renown: 1200}, quests: {done: 4, gold: 23456}, purse: 1234567}]; }
    const sq = G.squads.list[0]; window.__rcSqName = window.__rcSqName || sq.name; sq.name = 'The Lantern Wardens of the Ashen Vale'; window.__rcSq = sq.id;
    const mk = (o) => { S.list.push(Object.assign({id: ++S.n, v: 1, day: Math.floor(G.clock/1800) + 1, at: G.clock}, o)); return S.n; };
    window.__rcS = mk({kind: 'squad', squad: sq.id, squadName: sq.name, site: 'gannet', siteName: 'The Wreck of the Black Gannet', grade: 7, who: N.map((n, i) => ({n, cls: ['paladin', 'ranger', 'mage', 'berserker'][i], lv0: 99, lv: i % 2 ? 100 : 99, xp: 9876543})), won: false, floor: 6, fellBack: true, gold: 9876543, purse: 1234567, renown: 1234.5, haul: st.map((it, i) => ({it: HL.lite(it), at: ['stash', 'sold', 'salvaged', 'cleared'][i % 4]})), hauln: 23, wounds: [{n: N[0], until: G.clock + 3000, grave: true}, {n: N[1], until: G.clock + 600}], beast: {name: 'Morvath the Twice-Risen, Lord of the Drowned Choir', slain: true, named: true}});
    window.__rcS2 = mk({kind: 'squad', squad: sq.id, squadName: sq.name, site: 'palewatch', siteName: 'The Pale Watch', grade: 3, who: N.map((n, i) => ({n, cls: 'knight', lv0: 40, lv: 40, xp: 1234})), won: true, floor: 4, gold: 2345, purse: 12345, renown: 4, haul: [], hauln: 0, wounds: [], rescue: null});
    G.realm.feed.push({day: Math.floor(G.clock/1800) + 1, text: sq.name + ' came back beaten from The Wreck of the Black Gannet.', bad: true, card: window.__rcS});
    q.hud.open({k: 'runcard', id: window.__rcS, prev: {k: 'feed'}}); await new Promise(z => setTimeout(z, 300));`],
  ['worst-runcard-loan', `const G = q.guild, RC = await import('/src/sim/runcards.js'), S = RC.fixRuns(G);
    S.list.push({id: ++S.n, v: 1, kind: 'loan', day: Math.floor(G.clock/1800) + 1, at: G.clock, site: 'gannet', siteName: 'The Wreck of the Black Gannet', grade: 7, guild: 'The Brotherhood of the Ashen Lantern', rival: 1, who: [{n: 'Theodoric Brightwater', cls: 'bard', lv0: 99, lv: 100, xp: 9876543}], won: true, fee: 4000000, gold: 4000000, wounds: [{n: 'Theodoric Brightwater', until: G.clock + 900, knock: true}], stand: {from: 55, to: 70}});
    q.hud.open({k: 'runcard', hero: 'Theodoric Brightwater', prev: {k: 'ghero', name: 'Theodoric Brightwater', prev: {k: 'roster'}}}); await new Promise(z => setTimeout(z, 300));`],
  ['worst-runcard-finder', `const G = q.guild, RC = await import('/src/sim/runcards.js'), HL = await import('/src/sim/haul.js'), S = RC.fixRuns(G);
    S.list.push({id: ++S.n, v: 1, kind: 'finder', day: Math.floor(G.clock/1800) + 1, at: G.clock, site: 'gannet', siteName: 'The Wreck of the Black Gannet', grade: 8, guild: 'The Brotherhood of the Ashen Lantern', rival: 1, who: [{n: 'Seraphina Ashenford', cls: 'cleric', lv0: 98, lv: 100, xp: 9876543}], won: true, fell: false, floor: 7, stepped: true, short: true, share: 5432109, fee: 4000000, gold: 9432109, renown: 12.5, heads: 4, haul: [{it: HL.lite(G.stash[0]), at: 'left'}], hauln: 1, wounds: [{n: 'Seraphina Ashenford', until: G.clock + 6*1800, grave: true}], stand: {from: -30, to: -36}, stood: true});
    q.hud.open({k: 'ghero', name: 'Seraphina Ashenford', prev: {k: 'roster'}}); await new Promise(z => setTimeout(z, 200)); q.hud.open({k: 'runcard', hero: 'Seraphina Ashenford', prev: q.hud.modal}); await new Promise(z => setTimeout(z, 300));`],
  ['worst-runcard-hero', `q.hud.open({k: 'ghero', name: 'Seraphina Ashenford', prev: {k: 'roster'}}); await new Promise(z => setTimeout(z, 300));`],
  ['worst-runcard-muster', `q.hud.open({k: 'muster', prev: {k: 'roster'}}); await new Promise(z => setTimeout(z, 300));`],
  ['worst-runcard-older', `q.hud.open({k: 'runcard', squad: window.__rcSq, prev: {k: 'muster', prev: {k: 'roster'}}}); q.hud.modal.i = 1; await new Promise(z => setTimeout(z, 300));`],
  // Since you left with twenty squads (30 Nov, the user's choice: one line a squad, tapped for its run cards)
  ['worst-away-squads', `const G = q.guild, RC = await import('/src/sim/runcards.js'), HL = await import('/src/sim/haul.js'), S = RC.fixRuns(G), ids = [], st = G.stash.filter(Boolean);
    const NM = ['The Lantern Wardens of the Ashen Vale', 'The Grey Hounds of Coldwater Ford', 'The Sworn Shields of the Cinder Reach', 'The Mirewalkers of Reedmarsh'];
    for (let k = 0; k < 20; k++) for (let j = 0; j < 3; j++){ S.list.push({id: ++S.n, v: 1, kind: 'squad', squad: 7000 + k, squadName: NM[k % 4] + ' ' + (k + 1), day: Math.floor(G.clock/1800) + 1, at: G.clock, site: 'gannet', siteName: 'The Wreck of the Black Gannet', grade: 7,
      who: [], won: (k + j) % 3 !== 0, floor: 4, gold: 987654 + k, purse: 1000, renown: 2, haul: st.slice(j, j + 2).map(it => ({it: HL.lite(it), at: 'stash'})), hauln: 2, wounds: j === 1 ? [{n: 'Wilhelmina Ashcombe', until: G.clock + 900}] : []}); ids.push(S.n); }
    G.realm.report = {hours: 30, lived: 2, days: 3, log: [], levels: [], gold: 9876543, books: null, renown: 30, runs: ids}; q.hud.open({k: 'away'}); await new Promise(z => setTimeout(z, 300));`],
  ['worst-runcard-away', `const G = q.guild; G.realm.report = {hours: 6, lived: .6, days: 2, log: [], levels: [], gold: 9876543, books: null, renown: 30, runs: (G.realm.runs.list || []).slice(-4).map(r => r.id)}; q.hud.open({k: 'away'}); await new Promise(z => setTimeout(z, 300));`],
  ['worst-runcard-none', `q.hud.open({k: 'runcard', squad: -5, prev: {k: 'muster', prev: {k: 'roster'}}}); await new Promise(z => setTimeout(z, 300));`],
  ['worst-bonds', `const G = q.guild, base = G.heroes['Bartholomew Stormhald']; window.__bondsWas = window.__bondsWas || JSON.stringify(G.bonds || {}); G.bonds = G.bonds || {};
    for (let i = 0; Object.keys(G.heroes).length < 100; i++){ const n = 'Wilhelmina Featherstonehaugh-Ashcombe ' + (i + 1); G.heroes[n] = Object.assign(JSON.parse(JSON.stringify(base)), {cls: 'bard', duty: 'train', lv: 1}); }
    const N = Object.keys(G.heroes), key = (a, b) => [a, b].sort().join('|'); let s = 7; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j += 5){ s = (s*1103515245 + 12345) % 2147483648; G.bonds[key(N[i], N[j])] = Math.round(((s/2147483648)*2 - 1)*1000)/1000; }
    const C = G.company.members; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) G.bonds[key(C[i], C[j])] = [.95, .7, .4, .1, -.3, -.8][(i + j) % 6];
    q.hud.open({k: 'bonds', prev: {k: 'roster'}});`],
  ['worst-bonds-hero', `q.hud.open({k: 'bonds', hero: 'Wilhelmina Featherstonehaugh-Ashcombe 7', prev: {k: 'ghero', name: 'Wilhelmina Featherstonehaugh-Ashcombe 7', _title: 'WILHELMINA FEATHERSTONEHAUGH-ASHCOMBE 7', prev: {k: 'roster'}}});`],
  ['worst-bonds-pick', `q.hud.open({k: 'bonds', pop: 'pick', prev: {k: 'roster'}});`],
  ['worst-bonds-guild', `q.hud.tabTo('guild');`],
  ['worst-bonds-done', `const G = q.guild; for (const n of Object.keys(G.heroes)) if (n.startsWith('Wilhelmina Featherstonehaugh-Ashcombe ')) delete G.heroes[n]; if (window.__bondsWas) G.bonds = JSON.parse(window.__bondsWas); window.__bondsWas = null; q.hud.open({k: 'roster'});`],
  ['worst-dungeon', `q.hud.modal = null; q.testRun({seed: 4252, site: 'gannet'}); q.step(60); q.hud.modal = null; q.hud.toast = {drop: Object.assign({}, q.run.heroes[0].gear.weapon, {rar: 'anc', name: 'Kingsbane, the Oath of the Lantern Wardens'}), up: 12.5, who: q.run.heroes[0].name, t: 0}; await new Promise(z => setTimeout(z, 300));`],
  // what is on each hero, on the dungeon's party panel (the user, 30 Nov): every hero with more effects than fit, four and six heroes, and the list
  ['worst-run-effects', `const G = q.guild; q.hud.open(null); q.hud.modal = null; const T = G.realm.trip || (G.realm.trip = {}); T.party = G.company.members.filter(n => G.heroes[n]).slice(0, 4); T.phase = 'home'; T.place = 'hall'; q.testRun({seed: 4253, site: 'palewatch'}); q.step(20); q.hud.modal = null; q.hud.toast = null; const r = q.run, t = r.t; r.heroes.forEach((h, i) => { h.buffs = [{k: 'dmg', v: .1, until: t + 60, sid: 'k_rally'}, {k: 'aspd', v: .1, until: t + 50, song: true}, {k: 'leech', v: .1, until: t + 40}, {k: 'armour', v: .1, until: t + 30}, {k: 'aspd', v: .1, until: t + 4, pwHaste: true}]; h.ward = 50; h.wardT = 3; h.burn = {t: 2, dps: 1}; h.poison = {t: 3, dps: 1}; h.chill = 1.5; h.stunT = t + 1 + i; h.shaken = true; h.virtue = 'steadfast'; h.rotAura = t + 99; h.dots = [{hps: 1, until: t + 5, src: r.heroes[0].id}, {dps: 1, until: t + 6, src: 'x', curse: true}]; }); q.setSpeed(0); await new Promise(z => setTimeout(z, 500));`],
  ['worst-run-effects-six', `const G = q.guild; q.hud.open(null); q.hud.modal = null; const T = G.realm.trip || (G.realm.trip = {}); const base = Object.values(G.heroes)[0]; for (const n of ['Seraphina Ashenford', 'Theodoric Brightwater']) if (Object.keys(G.heroes).length < 6 && !G.heroes[n]) G.heroes[n] = Object.assign(JSON.parse(JSON.stringify(base)), {name: n, id: 'fx_' + n.length}); T.party = G.company.members.filter(n => G.heroes[n]).concat(Object.keys(G.heroes).filter(n => !G.company.members.includes(n))).slice(0, 6); T.phase = 'home'; T.place = 'hall'; q.testRun({seed: 4253, site: 'palewatch'}); q.step(20); q.hud.modal = null; q.hud.toast = null; const r = q.run, t = r.t; r.heroes.forEach((h, i) => { h.buffs = [{k: 'dmg', v: .1, until: t + 60, sid: 'k_rally'}, {k: 'aspd', v: .1, until: t + 50, song: true}, {k: 'leech', v: .1, until: t + 40}, {k: 'armour', v: .1, until: t + 30}, {k: 'aspd', v: .1, until: t + 4, pwHaste: true}]; h.ward = 50; h.wardT = 3; h.burn = {t: 2, dps: 1}; h.poison = {t: 3, dps: 1}; h.chill = 1.5; h.stunT = t + 1 + i; h.shaken = true; h.virtue = 'steadfast'; h.rotAura = t + 99; h.dots = [{hps: 1, until: t + 5, src: r.heroes[0].id}, {dps: 1, until: t + 6, src: 'x', curse: true}]; }); q.setSpeed(0); await new Promise(z => setTimeout(z, 500));`],
  ['worst-run-effects-done', `const G = q.guild; for (const n of ['Seraphina Ashenford', 'Theodoric Brightwater']) if (G.heroes[n] && String(G.heroes[n].id).startsWith('fx_')) delete G.heroes[n]; q.hud.open(null); q.hud.modal = null;`],
  ['worst-done', `const G = q.guild, W = JSON.parse(window.__worstWas || 'null'); window.__worstWas = null; if (W){ G.company.members = W.m; if (G.realm.trip && W.p) G.realm.trip.party = W.p; } G.realm.request = null; for (const n of ['Wilhelmina Ashcombe', 'Bartholomew Stormhald', 'Evangeline Hollowell', 'Maximilian Varrowmere', 'Seraphina Ashenford', 'Theodoric Brightwater']) delete G.heroes[n]; if (G.realm.runs) G.realm.runs.list = G.realm.runs.list.filter(r => r.at !== undefined && !/Lantern Wardens|Ashen Lantern/.test(r.squadName || r.guild || '')); G.squads.list = (G.squads.list || []).filter(z => z.id !== 9001); if (window.__rcSqName && G.squads.list[0]) G.squads.list[0].name = window.__rcSqName; G.realm.report = null; q.hud.open({k: 'realm'});`],
  // the Master Emeritus's family in the Quarter, and his person card (iq-m5-321): the great hall restored, then put back as it was
  ['hallmap-emeritus', `const G = q.guild, H0 = await import('/src/sim/hall.js'); window.__emWas = JSON.stringify({rooms: G.rooms, rank: G.realm.rank}); for (const id of Object.keys(H0.ROOMS)) G.rooms[id] = Math.max(G.rooms[id] || 0, 4); G.realm.rank = 'B'; q.hud.npc = null; q.hud.modal = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 2500)); const H = q.hall; for (let k = 0; k < 50 && !H.walkers.get('f_alastair'); k++) await new Promise(r => setTimeout(r, 100)); const A = H.walkers.get('f_alastair'); if (A){ H.cam = [A.x, A.y + .5]; q.hud.onNpc('f_alastair'); } await new Promise(r => setTimeout(r, 900));`],
  ['hallmap-jovane', `const H = q.hall, J = H.walkers.get('f_jovane'); q.hud.npc = null; if (J){ H.cam = [J.x, J.y + .5]; q.hud.onNpc('f_jovane'); } await new Promise(r => setTimeout(r, 900));`],
  ['hallmap-emeritus-done', `const G = q.guild, W = JSON.parse(window.__emWas || 'null'); q.hud.npc = null; if (W){ G.rooms = W.rooms; G.realm.rank = W.rank; } window.__emWas = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 600));`],
  // heroes riding out on social work, told and watched (view/ridenote.js, 15 Dec): two of the guild sent by the player to the Guild Tourney,
  // the notice under the header and the Quarter watched as they walk out; then the party on the realm map; then put back
  ['ride-out-hall', `const G = q.guild, L = await import('/src/sim/loans.js'), R = await import('/src/sim/realm.js'), V = ((G.realm.rivals || {}).list || [])[0]; window.__rideWas = (G.realm.loans || []).length; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 900));
    const SB = await import('/src/sim/sentby.js'); if (V) for (let i = 0; i < 2; i++) SB.asYou(() => L.startLoan(G, {from: V.id, guild: V.name, col: '#a04040', site: R.SITES[3].id, kind: 'tourney'})); await new Promise(r => setTimeout(r, 2500));`],      /* (sent as the player's own, so they are watched: sim/sentby.js) */
  ['ride-on-map', `q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 1500));`],
  ['ride-done', `const G = q.guild, n = window.__rideWas; if (n != null && G.realm.loans) G.realm.loans.length = Math.min(G.realm.loans.length, n); window.__rideWas = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 600));`],
  // (last: it leaves a contract under way, so no later state is drawn over its result card)
  ['run-six', `const G = q.guild; q.hud.open(null); q.hud.modal = null; const T = G.realm.trip || (G.realm.trip = {}); T.party = G.company.members.filter(n => G.heroes[n]).slice(0, 6); T.phase = 'home'; T.place = 'hall'; q.testRun({seed: 4250, site: 'palewatch'}); q.step(30); q.hud.modal = null; q.hud.toast = null;`],
  ['run-card-worst', `const G = q.guild; q.hud.open(null); q.hud.modal = null; const T = G.realm.trip || (G.realm.trip = {}); T.party = G.company.members.filter(n => G.heroes[n]).slice(0, 4); T.phase = 'home'; T.place = 'hall'; q.testRun({seed: 4251, site: 'palewatch'}); q.step(20); const put = () => { const r = q.run; if (!r) return; r.heat = {n: 3, rift: true, mods: ['aura:rot', 'fortified', 'hollow']}; r.weather = {k: 'flood', strength: 1}; r.deathmarkOn = true; r.slain = 1234; r.cardBusy = true; }; put(); const iv = setInterval(put, 30); setTimeout(() => clearInterval(iv), 8000); q.hud.modal = null; q.hud.toast = null;`],      // the dungeon's card at its fullest: a Rift, the weather, a night's words, a Deathmark (iq-m5-330c)
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  // the language engine reads every line drawn on every screen (iq-m5-099, tools/police/language.mjs): the guild's name as
  // written, no dice jargon, no Day N, no counts of rooms or steps, no renamed words; a fault prints as "words:"
  const LGM = await import(require('url').pathToFileURL(require('path').join(__dirname, 'police', 'language.mjs')).href);
  const b = await chromium.launch(); let problems = 0, tapWarnAll = 0; const missing = new Set();
  for (const [phone, w, h, dpr, , , short] of PHONES){ if (process.env.PHONE && !process.env.PHONE.split(',').includes(phone)) continue;      // PHONE=a,b: just those phones
    const c = await b.newContext({viewport: {width: w, height: h - (short || 0)}, screen: {width: w, height: h}, deviceScaleFactor: dpr, hasTouch: true, isMobile: true});
    /* the page's own dice seeded, the same every run for the same phone (Alastair, 20 Dec, "Yes, do all of it": fixed seeds for
       the deploying run): the audit's live screens (the hall's talk, the map's crowds) came out differently each run, each run a
       new overlap; the explore run (IQ_SEED_SALT) salts it */
    await c.addInitScript(seed => { let a = seed >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; },
      [...`iq-audit:${w}x${h}@${dpr}:${process.env.IQ_SEED_SALT || ''}`].reduce((hh, ch) => Math.imul(hh ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261));
    const p = await c.newPage();
    if (short) await p.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'standalone', {get: () => true, configurable: true}); });      // (an app on the home screen)
    const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && m.text().startsWith('frame error')) errs.push(m.text().slice(0, 200)); });
    await p.goto(`http://localhost:${process.env.PORT || 8765}/?dev=1`); await p.waitForTimeout(1500);
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1200);
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});      // (the start page goes by itself under automation, iq-m5-088)
    await p.addStyleTag({content: `#safe{height:${PHONES.find(q => q[0] === phone)[4]}px !important} #safeb{height:${PHONES.find(q => q[0] === phone)[5]}px !important}`});
    await p.evaluate(() => { const P = CanvasRenderingContext2D.prototype; if (!P.__auditFill){ const F = P.fillRect; P.__auditFill = true;      // the solid boxes chips and tags are drawn with (see the note at the top)
        P.fillRect = function(x, y, w, h){ const A = globalThis.__IQ_AUDIT; if (A && A.on && h >= 9 && h <= 40 && w >= 14 && this.globalAlpha > .5 && typeof this.fillStyle === 'string' && !/^rgba\([^)]*,\s*0?\.[0-5]\d*\)$/.test(this.fillStyle))
            (A.fills = A.fills || []).push({x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), cv: this.canvas, seq: A.seq = (A.seq || 0) + 1});
          if (A && A.on && w >= 8 && h >= 8 && this.globalAlpha > .5 && !(w >= this.canvas.width*.9 && h >= this.canvas.height*.9))      // any solid backing under HUD text (the bare-text check)
            (A.under = A.under || []).push({x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), cv: this.canvas, seq: A.seq = (A.seq || 0) + 1});
          return F.call(this, x, y, w, h); }; }
      window.dispatchEvent(new Event('resize')); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} }); await p.waitForTimeout(1300);
    if (process.env.TEXT) await p.evaluate(t => { const q = window.__iq; q.guild.settings = Object.assign({}, q.guild.settings || {}, {text: t}); }, TEXT_VAL(process.env.TEXT));      // TEXT=small|standard|large (or the kept value -1|0|1): the text size (iq-m5-265, iq-m5-268, view/uiengine.js TEXT_SIZE)
    // play one contract so the stash has items, then start the next
    await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; let k = 0; while (!q.run && k++ < 300) q.advance(300);      // (the new guild's welcome card has its own states, iq-m5-132)
      while (q.run && !q.run.result) q.step(200); let j = 0; while ((!q.run || q.run.result) && j++ < 600) q.advance(300); q.step(600); q.hud.modal = null; q.hud.showResult = null; });
    const WORST = (process.env.WORST_PHONES || 'iPhone 16 Pro,iPhone 17 Pro Max').split(','), PRESS = process.env.PRESS !== '0' && phone === (process.env.PRESS_PHONE || 'iPhone 17 Pro');
    for (const [name, js] of STATES){ if (ONLY && !ONLY.has(name)) continue; if (name.startsWith('worst-') && !WORST.includes(phone)) continue;      // (the worst case on the narrowest phones, iq-m5-215)
      let res; try { res = await p.evaluate(async ([js, TIPS_ON, PRESS_ON, MOMENT]) => {
        const q = window.__iq; q.hud.note = null; const stage = async kit => { const m = await import('/src/sim/run.js'); const f = m.stageBoss(q.run, kit); q.step(200); return f; };
        await (new Function('q', 'stage', 'return (async () => {' + js + '})()'))(q, stage);
        // a set's piece found by the contracts played above has its moment over whatever is on the screen (src/view/setshow.js): put away
        // here, as a note is, so the page the state opened is what is read; the moment has states of its own (set-moment*)
        const SMO = await import('/src/view/setshow.js'); if (!MOMENT){ SMO.playMoment(null); if (q.guild.sets) q.guild.sets.shown = null; }
        // (426, the user's yes of 24 Dec: read once the screen is drawn) a town still being built and painted for the first time shows
        // its dark cover alone, "Entering <place>" (src/view/hud.js): what was read then is thrown away and read again once the cover
        // has lifted and faded, a minute at most; past it, or with anything else on the screen, the reading stands as it always did
        let FLB = []; for (const t0 = performance.now(); ;){
          globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; globalThis.__IQ_FADE = []; globalThis.__IQ_LABELS = null; globalThis.__IQ_FLOATS = {on: true, boxes: []}; globalThis.__IQ_FN0 = globalThis.__IQ_FRAMEN || 0;      /* (the frames drawn while the audit reads: named when the fade is missing) */
          await new Promise(r => requestAnimationFrame(r));
          FLB = (globalThis.__IQ_FLOATS || {boxes: []}).boxes; globalThis.__IQ_FLOATS = null; globalThis.__IQ_LABELS = [];      /* (the labels of the frame the audit reads) */
          await new Promise(r => requestAnimationFrame(r));
          const W0 = globalThis.__IQ_AUDIT.texts.filter(t => t.str.trim()), left = () => performance.now() - t0 < 60000;
          if (!W0.length || !W0.every(t => /^Entering /.test(t.str)) || !left()) break;
          globalThis.__IQ_AUDIT.on = false; while (left() && ((q.hud.mode === 'town' && q.hud.arriving) || (q.hud.anim && q.hud.anim.mode < 1))) await new Promise(r => requestAnimationFrame(r)); }
        const A = globalThis.__IQ_AUDIT, FD = globalThis.__IQ_FADE || []; globalThis.__IQ_FADE = null;
        // (412, the user 19 Dec: "text bubble sitting weirdly above") speech as view/world.js drawLabels laid it, the frame read:
        // every bubble's tail ends on its own speaker's head (12 px at most from it), and in a fight on the iPhone 16 Pro's
        // 402 px no two of the bubbles, skill names and name tags are drawn over each other ("speech:")
        const speech = []; { const SPK = A.speech || [], TB = A.tboxes || [], SHm = await import('/src/view/sheets.js'), r = q.run;
          for (const b of SPK){ const d = Math.hypot(b.tip.x - b.head.x, b.tip.y - b.head.y); if (d > 12) speech.push(`a bubble's tail ends ${Math.round(d)} px from its speaker's head (12 at most): "${String(b.text).slice(0, 40)}"`); }
          const fight = r && (r.inFight || (r.scene && r.scene.phase === 'fight')) && (!q.hud.modal || SHm.isScene(q.hud.modal.k)) && window.innerWidth === 402;
          if (fight) for (let i = 0; i < TB.length; i++) for (let j = i + 1; j < TB.length; j++){ const a = TB[i], b2 = TB[j]; if (a.x < b2.x + b2.w && b2.x < a.x + a.w && a.y < b2.y + b2.h && b2.y < a.y + a.h) speech.push(`in a fight, a ${a.kind} "${String(a.text).slice(0, 30)}" drawn over a ${b2.kind} "${String(b2.text).slice(0, 30)}"`); } }
        // see-through (the user, 31 Oct): in a town only the Company and the hero being followed may make a building or prop go faint
        // lines broken the way a typesetter would (the user, 31 Oct): none ends on a word that leans on the next
        const below = t => A.texts.some(u => u !== t && Math.abs(u.y - t.y - 10) <= 1 && (Math.abs(u.x - t.x) <= 1 || Math.abs(u.x + u.w/2 - t.x - t.w/2) <= 2)), dangle = [...new Set(A.texts.filter(t => t.str !== t.str.toUpperCase() && /\s(a|an|the|of|to|in|on|at|by|and|or|for|&)$/i.test(t.str.trim()) && below(t)).map(t => `line ends on "${t.str.trim().split(' ').pop()}": ${t.str.trim()}`))];
        // a name kept whole (gfx/font.js wrapKeep, iq-m5-289: the dungeon card's "Ashzul the Bone / Lord waits"): one that fits its room and was still broken over two lines
        for (const o of A.whole || []) if (o.lines.some(l => A.texts.some(t => t.str.trim() === l.trim())) && !o.lines.some(l => l.includes(o.str))) dangle.push(`name broken over two lines: "${o.str}" in ${o.lines.join(' / ')}`);
        const seen = [...new Set(FD.filter(f => !f.poi).map(f => `faded for ${f.who}, who is not with the Company nor followed`))]; A.on = false; const W = A.texts.length ? A.texts[0].c : 0;
        const T = A.texts.filter(t => t.str.trim());
        const HS = (q.hud.hits || []).map(z => ({x: z.x, y: z.y, w: z.w, h: z.h, go: z.go || null, act: !!(z.fn && String(z.fn).replace(/\s/g, '') !== '()=>{}')}));      /* (act: a press that does something, for the offers half of the check, the menus audit 14 Dec) */      // (the buttons beside the words, for the dead-end check, iq-m5-184)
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
        // text that spills out of the solid box it sits in (a chip, a tag, a status box), the box drawn last under its middle
        const spill = [];
        for (const t of T){ if (!t.cv) continue; const mx = t.x + t.w/2, my = t.y + 3; let f = null;
          for (const b of A.fills || []) if (b.cv === t.cv && b.seq < t.seq && mx >= b.x && mx < b.x + b.w && my >= b.y && my < b.y + b.h && t.y >= b.y - 2 && t.y + t.h <= b.y + b.h + 2 && (!f || b.seq > f.seq)) f = b;
          if (f && (t.x < f.x - 1 || t.x + t.w > f.x + f.w + 1)) spill.push(`"${t.str}" runs out of its ${f.w}x${f.h} box at ${f.x},${f.y}`); }
        for (const s of spill) edge.push(s);
        // every line on a menu reads at least 4.5 to 1 against the panel it sits on (412, the user 19 Dec: "text colour", the
        // auction's grey lines hard to read on the dark panel): WCAG's relative luminance; the panel's colour read from the
        // pixels round the line (the commonest solid colour that is not the letters'), the letters' from the colour the line
        // was drawn in, laid over the panel by its alpha. On the iPhone 16 Pro's width (402) and while a sheet is up; a line
        // whose letters are not on screen (covered) is passed by. No allowance: no menu text is drawn as a disabled grey under
        // 4.5 to 1. Read now, before anything below draws another frame. Printed as "contrast:"
        const lowRaw = [], low = []; if (innerWidth === 402){ const hex = c => /^#[0-9a-f]{6}$/.test(c || '') ? [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)] : null;
          const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v/12.92 : Math.pow((v + .055)/1.055, 2.4); }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); };
          const ratio = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + .05)/(Math.min(la, lb) + .05); }, near = (a, b, d) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) <= d;
          const toHex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
          // (412, the audit's own correction) judged on a settled frame only. A sheet slides and fades in over MOTION.open
          // (view/hud.js drawModal: its words drawn at min(ease(sheet), .55 + .45 ease(tab)), so .62, .75 or .84 a frame or
          // two after it opens or after a tab changes), a sheet closing fades out over what is under it, and a shopkeeper's
          // bubble fades in over .18 s (view/interiors.js bubble, its words marked fading for the audit). A state is read a
          // couple of frames after it is set up, so those words were measured part-way in, at an alpha the screen never
          // rests at. When the read frame is caught in any of these, frames are let go by (up to 1.5 s) until the sheet has
          // settled and no bubble is fading, and that frame's words are judged instead, at full strength and with the same
          // 4.5 to 1. Nothing else changes: every other check keeps the frame it read (its hits and labels put back), and a
          // word drawn faint on purpose (a settled alpha under 1) is judged as drawn. Words under a sheet's dim are covered
          // already (view/hud.js drawSheet empties the audit's words when the sheet is drawn over them)
          let CA = A, CT = T; { const N = q.hud.anim || {}, moving = () => N.sheet < 1 || N.tab < 1 || !!N.out;
            if (moving() || T.some(t => t.fading)){ const KEEP = ['hits', 'footInfo', 'reserve', 'navLit', 'tickInfo'], kept = KEEP.map(k => q.hud[k]), L0 = globalThis.__IQ_LABELS, t0 = performance.now(); globalThis.__IQ_LABELS = null;
              try { do { const A2 = globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; await new Promise(r => requestAnimationFrame(r)); A2.on = false; CA = A2; CT = A2.texts.filter(t => t.str.trim()); } while ((moving() || CT.some(t => t.fading)) && performance.now() - t0 < 1500); }
              finally { globalThis.__IQ_AUDIT = A; globalThis.__IQ_LABELS = L0; KEEP.forEach((k, i) => { q.hud[k] = kept[i]; }); } } }
          const onPanel = t => { const mx = t.x + t.w/2, my = t.y + 3; return CA.boxes.some(bx => (bx.n === 'slate' || bx.n === 'plate') && mx >= bx.x && mx < bx.x + bx.w && my >= bx.y && my < bx.y + bx.h) || (CA.under || []).some(b => b.cv === t.cv && b.seq < t.seq && mx >= b.x && mx < b.x + b.w && my >= b.y && my < b.y + b.h); };
          const done = new Set();
          for (const t of CT){ const c0 = hex(t.col), key = t.str + '|' + t.x + '|' + t.y; if (!c0 || !t.cv || !t.cv.getContext || !(t.alpha > .05) || done.has(key) || !onPanel(t)) continue; done.add(key);
            const m = t.tf || [1, 1, 0, 0], X = Math.floor(t.x*m[0] + m[2]) - 1, Y = Math.floor(t.y*m[1] + m[3]) - 1, Wd = Math.ceil(t.w*m[0]) + 2, Ht = Math.ceil(7*m[1]) + 2;
            if (X < 0 || Y < 0 || X + Wd > t.cv.width || Y + Ht > t.cv.height || Wd < 3) continue;
            let px = null; try { const cx = t.cv.getContext('2d'); px = cx && cx.getImageData(X, Y, Wd, Ht).data; } catch (e) {} if (!px) continue;
            const count = new Map(); let solid = 0; for (let i = 0; i < px.length; i += 4){ if (px[i + 3] < 255) continue; solid++; const c = [px[i], px[i + 1], px[i + 2]]; if (near(c, c0, 40)) continue; const k = c.join(','); count.set(k, (count.get(k) || 0) + 1); }
            let bg = null, best = 0; for (const [k, n] of count) if (n > best){ best = n; bg = k.split(',').map(Number); }
            if (!bg || best < .2*(px.length/4)) continue;      // (no one solid ground round the line: over the scene, or a picture)
            const a = Math.min(1, t.alpha), fg = c0.map((v, i) => v*a + bg[i]*(1 - a));
            let shown = false; for (let i = 0; i < px.length && !shown; i += 4) if (near([px[i], px[i + 1], px[i + 2]], fg, 30)) shown = true;
            if (!shown) continue;
            const r = ratio(fg, bg); if (r < 4.5) lowRaw.push({k: t.col + ' on ' + toHex(bg), line: `"${t.str.trim().slice(0, 40)}" ${r.toFixed(2)} to 1 (${t.col}${a < 1 ? ' at ' + a.toFixed(2) : ''} on ${toHex(bg)}): under 4.5 to 1`}); } }
        for (const t of T) if (/\bdyn[0-9a-z]*_[a-z]+\d+|\[object Object\]/.test(t.str)) edge.push(`"${t.str}" shows a raw id, not a name (iq-m5-408: a place's own name, never its id)`);
        // rows of buttons on a card evenly laid (iq-m5-330c, the user: "big uneven gaps between its button rows"): two rows of
        // plates one above the other in the same column, nothing between them, more than half again a button's height apart
        { const P = A.boxes.filter(bx => bx.n === 'plate' && bx.h >= 10 && bx.h <= 40 && bx.w < W*.7), rows = new Map();
          for (const bx of P){ const k = Math.round(bx.y); const r = rows.get(k) || []; r.push(bx); rows.set(k, r); }
          const R = [...rows.entries()].sort((a, b) => a[0] - b[0]);
          for (let i = 0; i + 1 < R.length; i++){ const [ya, ra] = R[i], [yb, rb] = R[i + 1], ha = Math.max(...ra.map(b => b.h)), x0a = Math.min(...ra.map(b => b.x)), x0b = Math.min(...rb.map(b => b.x));
            const gap = yb - (ya + ha); if (Math.abs(x0a - x0b) > 2 || gap <= 0) continue;
            if (ra.length < 2 && rb.length < 2) continue;      /* (one card's group of chips, a row of two or more above or below: never a paged list's rows, each with its own button at the right) */
            const between = T.some(t => t.y > ya + ha && t.y + t.h < yb && t.x < x0a + 200 && t.x + t.w > x0a - W*.6);      /* (anything written between them on the card, the text to the buttons' left too: a list's rows each with their own buttons, the Company's seats, iq-m5-331) */
            if (!between && gap > Math.max(10, ha*1.5) && gap < ha*6) edge.push(`button rows ${Math.round(gap)} apart at ${x0a},${ya} (the buttons ${ha} high): lay them evenly, the gap between rows as between buttons`); } }
        // faint words written straight over the scene with nothing under them (iq-m5-062, the user: the hall's "8 at home
        // · 4 out" sat bare on the grass): on a map screen, a line in the faint colour must sit on a plate, panel or box
        // (the faint colour #a2a8b4 since 412, raised from #707684 to read 4.5 to 1)
        if (!q.hud.modal || ['hallmap', 'realm', 'town', 'camp'].includes(q.hud.modal.k)) for (const t of T){ if (t.col !== '#a2a8b4' || !t.cv || t.alpha < .5) continue; const mx = t.x + t.w/2, my = t.y + 3;
          const backed = A.boxes.some(bx => mx >= bx.x && mx < bx.x + bx.w && my >= bx.y && my < bx.y + bx.h) || (A.under || []).some(b => b.cv === t.cv && b.seq < t.seq && mx >= b.x && mx < b.x + b.w && my >= b.y && my < b.y + b.h);
          if (!backed) edge.push(`"${t.str}" is faint text on the bare scene, with no plate under it`); }
        // nothing is drawn under the iOS top fade (the header sits below the inset plus a margin)
        const top = q.safeTop || 0, fade = T.filter(t => t.y < top - 1).map(t => t.str);
        // the game's own gentle fade at the top (iq-m5-136, the user's point 14): drawn on every screen, and no word under it
        // (the strip and the cards under it start below it)
        { const tf = A.topFade || 0; if (!tf){ let why = ''; try { const L = JSON.parse(localStorage.getItem('ironquill.lasterr') || 'null'); if (L && L.when > Date.now() - 5000) why = ` (a frame failed: ${L.msg} at ${L.at})`; } catch (_) {} { const ST = globalThis.__IQ_START || {}, fn = (globalThis.__IQ_FRAMEN || 0) - (globalThis.__IQ_FN0 || 0); why += ` [${fn} frames drawn while read; mode ${q.hud.mode}; start page ${ST.on ? 'on (' + ST.reason + ')' : 'off'}; time away ${q.catching ? 'being settled' : 'no'}]`; }      /* (15 Dec) which way the frame left before the fade, so a miss names its cause */ fade.push('(the fade at the top of the screen was not drawn)' + why); }      /* (13 Dec) the frame's own error named, when one stopped the frame before the fade */ else { for (const t of T) if (t.y < tf + 1) fade.push(`${t.str} (under the fade at the top)`); if (top < tf + 2) fade.push(`(the header starts at ${top}, inside the fade at the top, ${tf})`); } }
        // one way out (iq-m5-162, the UI redesign's E1, signed off 7 Nov): every sheet on screen has the bar at its foot and no X;
        // the bar, pressed, goes where it says (BACK TO a sheet's name lands on that sheet, CLOSE on the scene behind, a choice
        // inside the sheet put away first); and the tab bar lights the tab that owns what is on screen by the table of sheets
        // (src/view/sheets.js). Every sheet opened must be in that table. Printed as "nav:"
        const nav = []; { let SH = null; try { SH = await import('/src/view/sheets.js'); } catch (e) {}
          { const M0 = q.hud.modal; if (M0 && SH && !SH.isScene(M0.k)){ const by = new Map(); for (const o of lowRaw){ const e = by.get(o.k); if (e) e.n++; else by.set(o.k, {line: o.line, n: 1}); } for (const e of by.values()) low.push(e.line + (e.n > 1 ? ` (and ${e.n - 1} more lines in the same colours)` : '')); } }      // (412) the contrast check's lines, on a sheet, one a pair of colours
          const M = q.hud.modal, shown = M && !(q.start && q.start.on) && !q.hud.catchUp && !q.hud.arriving && !(q.hud.mode === 'run' && q.run && q.run.result);
          // the game's speed and pause wherever game time runs (iq-m5-290, the user, 14 Nov: "the speed toggle (and pause) should be
          // seen everywhere that is (could be) affected by it"): every scene's own screen has its two buttons
          if (SH && !(q.start && q.start.on) && !(q.cloud && q.cloud.overlay) && !q.hud.deciding && !q.hud.catchUp && !q.hud.arriving && !q.hud.cardOpen && !SMO.momentOn() && (!M || SH.isScene(M.k)) && !(q.hud.mode === 'run' && q.run && q.run.result) && !(q.hud.hits || []).some(z => z.act === 'speed')) nav.push(`no speed box (pause and speed) on the ${q.hud.mode} screen '${M ? M.k : q.hud.mode}'`);
          if (SH && shown && !SH.isScene(M.k) && !q.hud.cardOpen){      // (a piece's card over the sheet: the card is what shows)
            if (!SH.isSheetKind(M.k)) nav.push(`the sheet '${M.k}' is not in the table of sheets (src/view/sheets.js)`);
            if (T.some(t => t.str.trim() === 'X')) nav.push(`an X is drawn on the sheet '${M.k}': the bar at its foot is the one way out`);
            const F = q.hud.footInfo;
            if (!F || F.of !== M || !T.some(t => t.str === (F.shown || F.label) && t.y >= F.y - 2)){ const SN = (globalThis.__IQ_STILLFRAME || {}).n || {}, fn = (globalThis.__IQ_FRAMEN || 0) - (globalThis.__IQ_FN0 || 0), lab = F && (F.shown || F.label), hit = lab ? T.filter(t => t.str === lab).map(t => Math.round(t.y)).join('/') : '';      /* (415: what the frame held, for the changing finding of 413) */
              nav.push(`the sheet '${M.k}' has no bar at its foot [${!F ? 'no foot drawn' : F.of !== M ? `the foot of '${F.of && F.of.k}'` : `"${lab}" at y ${Math.round(F.y)}, drawn at ${hit || 'none'}`}; ${T.length} words, ${fn} frames, still gpu ${SN.gpu || 0} part ${SN.part || 0} full ${SN.full || 0}; card ${!!q.hud.cardOpen}, note ${!!q.hud.note}]`); }
            else { const keep = {duty: M.duty, swap: M.swap, pop: M.pop}, ghost = q.hud._ghost; q.hud._ghost = true; let now;
              try { F.fn(); now = q.hud.modal; } finally { q.hud._ghost = ghost; Object.assign(M, keep); q.hud._modal = M; }
              if (F.inner){ if (now !== M) nav.push(`the bar on '${M.k}' says ${F.label} (putting a choice away) but left the sheet for ${now ? now.k : 'the scene'}`); }
              else if (now && SH.isSheetKind(now.k)){ const want = 'BACK TO ' + SH.nameOf(now); if (F.label !== want) nav.push(`the bar on '${M.k}' says ${F.label} but goes to '${now.k}' (${want})`); }
              else if (F.label !== 'CLOSE') nav.push(`the bar on '${M.k}' says ${F.label} but goes to ${now ? 'the scene ' + now.k : 'the screen behind'}`); } }
          // the Guild screen's tiles (iq-m5-176, D1): each drawn, and pressed, opens the sheet it names
          // (iq-m5-334p, grouped down: on the Guild screen the top tiles and the group rows, on a group's sheet its own tiles)
          const tilesHere = !SH || !shown ? [] : M.k === 'guild' && SH.GUILD_GROUPS ? SH.GUILD_TOP.map(SH.guildTile).concat(SH.GUILD_GROUPS.map(G => { const o = G.open && SH.guildTile(G.open); return o ? [o[0], G.name, G.line, o[3]] : ['guildgroup', G.name, G.line, 'ggroup:' + G.id]; }))
            : M.k === 'guildgroup' && SH.guildGroup ? (SH.guildGroup(M.grp) || {tiles: []}).tiles.map(SH.guildTile) : M.k === 'guild' && SH.GUILD_TILES ? SH.GUILD_TILES : [];
          if (tilesHere.length) for (const t of tilesHere){ let hit = q.hud.hits.find(z => z.tip === t[3] && z.fn && z.w > 60);
            if (!hit && T.some(t2 => /^PAGE \d+ OF \d+$/.test(t2.str))){ const pg0 = Object.assign({}, M.pg || {}); for (let pn = 1; pn < 4 && !hit; pn++){ M.pg = Object.assign({}, pg0, {guildtiles: pn}); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); hit = q.hud.hits.find(z => z.tip === t[3] && z.fn && z.w > 60); if (hit) T.push({str: t[1]}); } M.pg = pg0; }      /* (the tiles on a later page: the Text rule's pages, iq-m5-215) */
            if (!hit){ nav.push(`the Guild screen has no ${t[1]} tile`); continue; } if (!T.some(t2 => t2.str === t[1])) nav.push(`the Guild screen's ${t[1]} tile is not drawn in full`);
            const ghost = q.hud._ghost; q.hud._ghost = true; let now; try { hit.fn(); now = q.hud.modal; } finally { q.hud._ghost = ghost; q.hud._modal = M; q.hud.modal = M; }
            if (!now || now.k !== t[0] || now.prev !== M) nav.push(`the Guild screen's ${t[1]} tile opens ${now ? "'" + now.k + "'" : 'nothing'}, not '${t[0]}' over the Guild screen`); }
          if (SH && !(q.start && q.start.on) && !q.hud.catchUp && !q.hud.arriving){ const want = SH.tabOf(M, q.hud.mode), words = Object.values(SH.TAB_WORD);
            const tabs = T.filter(t => words.includes(t.str)), low = tabs.length ? Math.max(...tabs.map(t => t.y)) : 0, row = tabs.filter(t => t.y >= low - 2), lit = row.filter(t => t.col === '#f2c55e').map(t => t.str);
            const litNow = row.length >= 5 ? lit : q.hud.navLit ? [SH.TAB_WORD[q.hud.navLit]] : [];      // (a sheet covers the tab words the audit saw drawn; the tab bar's own record then)
            if (row.length >= 5 || q.hud.navLit){ if (litNow.length !== 1 || litNow[0] !== SH.TAB_WORD[want]) nav.push(`the tab bar lights ${litNow.join(', ') || 'nothing'} on ${M ? "'" + M.k + "'" : 'the screen'}; ${SH.TAB_WORD[want]} owns it`); } } }
        // a sample of the screen's tooltips (the user, 30 Oct): the first, a middle and the last thing with a tip, each
        // opened in turn; its card must sit on screen below the top fade, with every line in full and nothing overlapping
        const tipsBad = [], TH = TIPS_ON && !q.hud.arriving ? q.hud.hits.filter(z => z.tip && !z.tip.item) : []      /* (a piece opens its card, iq-m5-158: the card has screens of its own here) */, pick = [...new Set([TH[0], TH[Math.floor(TH.length/2)], TH[TH.length - 1]].filter(Boolean))];
        for (const h of pick){ if (!q.hud.tip(h.tip, h)) continue;
          globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()};
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          const B = globalThis.__IQ_AUDIT, Q = B.tip, nm = (q.hud.tipOpen && q.hud.tipOpen.t.title) || '?'; B.on = false; q.hud.tipClose();
          if (!Q){ tipsBad.push(`tip "${nm}" was not drawn`); continue; }
          const TT = B.texts.filter(t => t.str.trim() && t.x >= Q.x - 1 && t.x + t.w <= Q.x + Q.w + 1 && t.y >= Q.y - 1 && t.y + t.h <= Q.y + Q.h + 1);
          if (Q.x < 0 || Q.x + Q.w > W || Q.y < top - 1) tipsBad.push(`tip "${nm}" lies off screen or under the top fade`);
          const outside = B.texts.filter(t => t.str.trim() && !TT.includes(t) && t.x < Q.x + Q.w && Q.x < t.x + t.w && t.y < Q.y + Q.h && Q.y < t.y + t.h); if (outside.length) tipsBad.push(`tip "${nm}": text spills out of its card: ${outside[0].str}`);
          for (let i = 0; i < TT.length; i++) for (let j = i + 1; j < TT.length; j++){ const a = TT[i], b2 = TT[j]; if (a.x < b2.x + b2.w && b2.x < a.x + a.w && a.y < b2.y + b2.h && b2.y < a.y + a.h) tipsBad.push(`tip "${nm}": ${a.str} <-> ${b2.str}`); }
          for (const c of B.cut || []) tipsBad.push(`tip "${nm}" cut short: ${c}`); B.missing.forEach(m => A.missing.add(m)); }
        // the screen filled to its foot (iq-m5-113, the user: "the black bar below"): the canvas as tall as the screen, and
        // its last row not the page's own black (the tab bar's ground runs under the home indicator); a city's arrival cover
        // and the catch-up card are black on purpose
        // iq-m5-123 (the user, 3 Nov, the live site installed on an iPhone: CONTINUE cut in half by a black band at the foot): on
        // iOS 26 an installed app with the translucent status bar gets a web view one status bar short at the foot, and nothing
        // drawn past the window's foot ever shows (WebKit bug 301108); so the canvas is the window's height, never the
        // screen's, and every button sits whole above the window's foot and the home indicator
        const foot = []; { const cv = document.getElementById('screen'), ch = parseFloat(cv.style.height) || 0, ih = window.innerHeight;
          if (ch > ih + 1) foot.push(`the canvas is ${ch}px tall in a window of ${ih}px: its last ${Math.round(ch - ih)}px never show on an installed iPhone`);
          if (ch < ih - 1) foot.push(`the canvas is ${ch}px tall in a window of ${ih}px: a black band at the foot`);
          if (q.start && q.start.on){ const dpr = cv.width/(parseFloat(cv.style.width) || cv.width), us = (q.dev && q.dev.us) || Math.max(2, Math.round(cv.width/293))*.8, ib = (document.getElementById('safeb') || {getBoundingClientRect: () => ({height: 0})}).getBoundingClientRect().height;
            for (const h of q.start.hits || []){ const y1 = (h.y + h.h)*us/dpr; if (y1 > Math.min(ch, ih) - ib + .5) foot.push(`a start page button is cut by the screen's foot: it ends at ${Math.round(y1)}px, the window ${ih}px, the home indicator ${Math.round(ib)}px`); } }
          if (!q.hud.arriving && !q.hud.catchUp){ const g2 = cv.getContext('2d'), bare = y => { const D = g2.getImageData(0, y, cv.width, 1).data; let n = 0; for (let i = 0; i < D.length; i += 4) if (Math.abs(D[i] - 7) <= 1 && Math.abs(D[i + 1] - 6) <= 1 && Math.abs(D[i + 2] - 10) <= 1) n++; return n/(D.length/4); };
            if (bare(cv.height - 1) > .9) foot.push('black band at the foot: the last row is bare page black'); } }      // (the top: the strip's ground to the edge is held by the static check; a sheet's dim over it reads near black on purpose)
        // (iq-m5-215, the history audit's recommendation 6) -----------------------------------------------------------------
        // the HUD's own rectangles (hud.reserve: the status strip, the tab bar, the scene's cards, the dungeon's map, speed box
        // and party panel) and the screen's edges: no bubble, tag or plate of the world drawn into one or past one ("hud box:")
        const hudBox = [], labelSaid = []; { const R = q.hud.reserve, LB = globalThis.__IQ_LABELS || [], Wc = W || Math.ceil(q.dev.W/q.dev.us), Hc = Math.ceil(q.dev.H/q.dev.us); globalThis.__IQ_LABELS = null;
          for (const L of LB) if (L.text) labelSaid.push(String(L.text));      /* (iq-m5-323: the map's own tags and plates read by the language engine too: "undefined · undefined" was drawn as a site plate) */
          if (R) for (const L of LB){ const nm = `${L.kind}${L.text ? ' "' + String(L.text).slice(0, 40) + '"' : ''}`;
            if (L.x < -1 || L.y < -1 || L.x + L.w > Wc + 1 || L.y + L.h > Hc + 1){ hudBox.push(`a ${nm} runs past the screen's edge (${Math.round(L.x)},${Math.round(L.y)} ${Math.round(L.w)}x${Math.round(L.h)})`); continue; }
            const b = R.find(r => L.x < r.x + r.w - 1 && r.x < L.x + L.w - 1 && L.y < r.y + r.h - 1 && r.y < L.y + L.h - 1); if (b) hudBox.push(`a ${nm} is drawn into ${b.n}`); } }
        // tap targets (view/tapslop.js: each button grown into the free space round it): under 40 CSS px either way fails, a
        // full-width list row (TAP_ROW) under 28; under 44 is counted ("tap:")
        const tap = [], tapWarn = []; if (!(q.start && q.start.on) && !q.hud.catchUp && !q.hud.arriving){ const TS = await import('/src/view/tapslop.js'), u = q.dev.us/q.dev.dpr, Wc = Math.ceil(q.dev.W/q.dev.us), Hc = Math.ceil(q.dev.H/q.dev.us);
          for (const z of TS.tapRects(q.hud.hits, Wc, Hc, u)){ const h = z.hit; if (h.x < 0 || h.y < 0 || h.x + h.w > Wc || h.y + h.h > Hc) continue;      // (a map's thing half off the screen: pan to it)
            const row = h.w >= .6*Wc, floor = row ? TS.TAP.row : TS.TAP.fail, cw = Math.round(z.w*u), ch = Math.round(z.h*u), m = Math.min(cw, ch);
            const what = (T.find(t => t.x >= h.x - 2 && t.x + t.w <= h.x + h.w + 2 && t.y >= h.y - 2 && t.y + t.h <= h.y + h.h + 2) || {}).str || (typeof h.tip === 'string' ? h.tip : '');
            if (m < floor && !h.fig) tap.push({k: `${row ? 'row' : 'button'}|${String(what || h.tip || '').slice(0, 30).replace(/\d+/g, '#')}`, line: `a ${row ? 'list row' : 'button'} ${what ? '"' + String(what).slice(0, 30) + '" ' : ''}at ${Math.round(h.x)},${Math.round(h.y)} taps ${cw}x${ch} CSS px (under ${floor})`});
            else if (m < TS.TAP.min) tapWarn.push(m); } }
        // every button reached through the real tap path (iq-m5-324a, the user, 21 Nov: on one screen neither of two buttons
        // answered; iq-m5-323c's HIRE had a row's own hit in front of it): a tap at each button's middle, through
        // view/tapslop.js tapHit as main.js tap takes it, must reach that button, not another hit and not nothing ("press:")
        const reach = []; if (!(q.start && q.start.on) && !q.hud.catchUp && !q.hud.arriving && !q.hud.cardOpen && !q.hud.tipOpen){      /* (an open tip or item card takes every tap under it on purpose) */ const TS = await import('/src/view/tapslop.js'), u = q.dev.us/q.dev.dpr, Wc = Math.ceil(q.dev.W/q.dev.us), Hc = Math.ceil(q.dev.H/q.dev.us), area = Wc*Hc, HH = q.hud.hits;
          // a hit's own words: those inside it that a tap at their middle does not give to another button (iq-m5-327: a map's
          // mark under a decision card took that card's NOT NOW for its own, and a wait line's CHOOSE under the seat card the
          // card's CHOOSE, and were called covered; a card's own catch-all is no button, so its buttons keep their words)
          const ownT = new Map(), wordsOf = z => { if (ownT.has(z)) return ownT.get(z); const r = T.map((t, i) => [t, i]).filter(([t]) => t.x >= z.x - 2 && t.x + t.w <= z.x + z.w + 2 && t.y >= z.y - 2 && t.y + t.h <= z.y + z.h + 2).filter(([t]) => { const o = TS.tapHit(HH, t.x + t.w/2, t.y + t.h/2, Wc, Hc, u); return !o || o === z || TS.swallow(o) || o.bg || (o.fn && o.fn === z.fn); }); ownT.set(z, r); return r; };
          const nameOf = z => ((wordsOf(z)[0] || [])[0] || {}).str || (typeof z.tip === 'string' ? 'tip ' + z.tip : z.act || '?');
          const seenR = new Set(); for (const h of HH){ if (!(h.fn || h.act) || h.bg || h.keep || TS.swallow(h) || h.w*h.h >= .3*area || h.w <= 0 || h.h <= 0) continue;
            if (h.x < 0 || h.y < 0 || h.x + h.w > Wc || h.y + h.h > Hc) continue;
            const same = z => z === h || (z && z.fn && z.fn === h.fn) || (z && h.act && z.act === h.act) || (z && Math.abs(z.x - h.x) < .5 && Math.abs(z.y - h.y) < .5 && Math.abs(z.w - h.w) < .5 && Math.abs(z.h - h.h) < .5 && String(z.fn) === String(h.fn));      /* (the same button pushed twice) */
            // its middle and four points inward: covered only when none of them reaches it (a child button drawn inside a row, a
            // chip inside a banner, leaves the rest of it to the tap); an open tip's catch-anywhere (keep) is no fault: any tap
            // closes the tip first, as it should; two hits doing the same thing under the same words are one
            const pts = [[.5, .5], [.2, .5], [.8, .5], [.5, .25], [.5, .75]].map(([a, b]) => [h.x + h.w*a, h.y + h.h*b]), gots = pts.map(([px, py]) => TS.tapHit(HH, px, py, Wc, Hc, u));
            if (gots.some(same)) continue; const got = gots[0]; if (got && (got.keep || /tipOpen = null|cardOpen = null/.test(String(got.fn)))) continue;      /* (an open tip's or card's own) */ if (got && nameOf(got) === nameOf(h) && nameOf(h) !== '?') continue;
            // drawn under what covers it (a map's or a sheet's target under a card over it) is no fault: only a button whose own words
            // were drawn after (over) what takes its tap, or that nothing takes, is one; a hit with no words of its own is left to the eye
            const ti = z => (wordsOf(z)[0] || [null, -1])[1], hi = ti(h);
            if (hi < 0) continue; if (got){ const gi = ti(got); if (gi >= 0 && gi > hi) continue; }
            const k = `${Math.round(h.x)},${Math.round(h.y)}`; if (seenR.has(k)) continue; seenR.add(k);
            reach.push(`"${String(nameOf(h)).slice(0, 30)}" at ${k} ${Math.round(h.w)}x${Math.round(h.h)} is covered: a tap on it reaches ${got ? `"${String(nameOf(got)).slice(0, 30)}" at ${Math.round(got.x)},${Math.round(got.y)} ${Math.round(got.w)}x${Math.round(got.h)} (${String(got.fn || got.act || got.tip || '').replace(/\s+/g, ' ').slice(0, 50)})` : 'nothing'}`); } }
        // the dungeon's chronicle: six lines at most (the user, 19 Nov), each in full ("chronicle:")
        // floating words and numbers never over each other (iq-m5-324a, the user: a skill's name drawn on a damage number)
        const floatsBad = []; for (let i = 0; i < FLB.length; i++) for (let j = i + 1; j < FLB.length; j++){ const a = FLB[i], b2 = FLB[j]; if (a.x < b2.x + b2.w - .5 && b2.x < a.x + a.w - .5 && a.y < b2.y + b2.h - .5 && b2.y < a.y + a.h - .5) floatsBad.push(`floating words drawn over each other: "${a.text}" and "${b2.text}"`); }
        const chron = floatsBad.slice(); if (q.hud.mode === 'run' && !q.hud.modal && q.hud.tickInfo){ const I = q.hud.tickInfo, F = await import('/src/gfx/font.js');
          if (I.n > (I.max || 6)) chron.push(`the chronicle draws ${I.n} lines (${I.max || 6} at most)`); for (const l of I.lines) if (F.textWidth(l) > I.room) chron.push(`a chronicle line runs past its room: ${l}`); }
        // every target on the screen pressed (one phone, PRESS_PHONE): each must change something, the sheet, a choice, a tip,
        // the guild, or call out to the game; the guild and the HUD put back after each ("press:")
        const press = []; if (PRESS_ON && !(q.start && q.start.on) && !q.hud.catchUp && !q.hud.arriving){ const H = q.hud, G = q.guild, area = (Math.ceil(q.dev.W/q.dev.us))*(Math.ceil(q.dev.H/q.dev.us));
          const back = (t, v) => { if (Array.isArray(v)){ if (!Array.isArray(t)) return v; t.length = v.length; for (let i = 0; i < v.length; i++) t[i] = back(t[i], v[i]); return t; }
            if (v && typeof v === 'object'){ if (!t || typeof t !== 'object' || Array.isArray(t)) return v; for (const k of Object.keys(t)) if (!(k in v)) delete t[k]; for (const k of Object.keys(v)) t[k] = back(t[k], v[k]); return t; } return v; };
          const FIELDS = ['sel', 'note', 'tipOpen', 'cardOpen', 'follow', 'followSquad', 'toast', 'banner', 'showResult', 'watchScene', 'npc', 'trophy', 'peek', 'basket', 'edictInfo', 'findCard', 'pop', 'mode'];
          const deep = o => { const seen = new WeakSet(); try { return JSON.stringify(o, (k, v) => { if (k === 'prev' || k === 'back' || k === '_title' || typeof v === 'function') return undefined; if (v && typeof v === 'object'){ if (seen.has(v)) return undefined; seen.add(v); } return v; }); } catch (e){ return String(o); } };
          const fp = () => { const st = []; for (let m = H._modal; m; m = m.prev) st.push(deep(m)); return st.join('>') + '|' + FIELDS.map(k => deep(H[k])).join('|') + '|' + deep(H.pg || null); };
          const shown = () => (globalThis.__IQ_AUDIT || {texts: []}).texts.map(t => t.str).filter(s2 => !/\d\d:\d\d/.test(s2)).join('\n');
          const SW = (await import('/src/view/tapslop.js')).swallow, hits = H.hits.slice().filter(h => !h.bg && !h.keep && !h.on && !h.off && !SW(h) &&      /* (on: the tab showing; off: a button drawn faint, as at a list's end) */ h.w*h.h < .3*area && (h.fn || h.tip) && h.w > 0 && h.h > 0 && !(H.footInfo && h.fn === H.footInfo.fn) && !(H.navHits || []).some(n => n.x === h.x && n.y === h.y));
          const ons = Object.keys(H).filter(k => /^on[A-Z]/.test(k) && typeof H[k] === 'function'), orig = {}; let called = null; for (const k of ons){ orig[k] = H[k]; H[k] = (...a) => { called = k; }; }
          const gs = JSON.stringify(G), keep = {}; for (const k of FIELDS) keep[k] = H[k]; const pg0 = deep(H.pg || null), m0 = H._modal, ghost = H._ghost, seenAt = new Set(), base = T.map(t => t.str).filter(s2 => !/\d\d:\d\d/.test(s2)).join('\n');
          const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          try { for (const h of hits){ const key = `${Math.round(h.x)},${Math.round(h.y)}`; if (seenAt.has(key)) continue; seenAt.add(key); called = null; H._ghost = true; const f0 = fp();
              let err = null; try { if (h.fn) h.fn(); else H.tapTip(h); } catch (e){ err = e; }
              let changed = called || h.act || H._modal !== m0 || fp() !== f0 || H.tipOpen || H.cardOpen || JSON.stringify(G) !== gs;
              if (!changed && !err){ H._ghost = ghost; globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; await frame(); changed = shown() !== base; globalThis.__IQ_AUDIT = null; }      // (nothing in the state seen: what the screen shows, a frame on)
              const what = (T.find(t => t.x >= h.x - 2 && t.x + t.w <= h.x + h.w + 2 && t.y >= h.y - 2 && t.y + t.h <= h.y + h.h + 2) || {}).str || (typeof h.tip === 'string' ? 'tip ' + h.tip : '?');
              if (err) press.push(`pressing "${String(what).slice(0, 30)}" at ${key} throws: ${String(err).split('\n')[0]}`);
              else if (!changed) press.push(`"${String(what).slice(0, 30)}" at ${key} changes nothing when pressed`);
              if (JSON.stringify(G) !== gs) back(G, JSON.parse(gs)); H._modal = m0; for (const k of FIELDS) H[k] = keep[k]; if (H.pg && deep(H.pg) !== pg0) back(H.pg, JSON.parse(pg0)); } }
          finally { for (const k of ons) H[k] = orig[k]; H._ghost = ghost; H._modal = m0; } }
        { const MV = globalThis.__IQ_MEASURING; if (MV && MV.stray){ edge.push(`words written on the screen while a sheet was only being measured (${MV.stray} lines, the last "${String(MV.last).slice(0, 40)}"): they stand over the page (411, the user's SETTINGS)`); MV.stray = 0; } }
        return {hudBox, speech, tap, tapWarn: tapWarn.length, chron, press: reach.concat(press), low, nav, foot, over, off, edge: [...new Set(edge)], missing: [...A.missing], cut: [...new Set(A.cut || [])], fade, tipsBad, seen, dangle, said: T.map(t => t.str).concat(labelSaid), deadT: T.map(t => ({str: t.str, x: t.x, y: t.y, w: t.w})), deadH: HS, dots: (A.dots || []).length, book: !!(q.hud.modal && q.hud.modal.k === 'handbook')};
      }, [js, process.env.TIPS !== '0', PRESS, name.startsWith('set-moment')]); } catch (e) { problems++; console.log(`${phone} · ${name}
   error: ${String(e).split('\n')[0]}`); continue; }
      res.missing.forEach(m => missing.add(m));
      res.words = await LGM.rendered(res.said || []);
      // no dead ends (iq-m5-184, the UI redesign's build 4): a line that sends you somewhere sits beside a button that goes there
      res.dead = res.book ? [] : LGM.deadRendered(res.deadT || [], res.deadH || []);      // (the Handbook's pages explain where things are, as tips do)
      tapWarnAll += res.tapWarn || 0;
      res.tap = res.tap.map(t => t.line);
      if (res.hudBox.length || res.speech.length || res.tap.length || res.chron.length || res.press.length){ problems++; console.log(`${phone} · ${name}`); for (const o of res.hudBox) console.log('   hud box: ' + o); for (const o of res.speech) console.log('   speech: ' + o); for (const o of res.tap) console.log('   tap: ' + o); for (const o of res.chron) console.log('   chronicle: ' + o); for (const o of res.press) console.log('   press: ' + o); }
      if (res.low.length || res.nav.length || res.foot.length || res.over.length || res.off.length || res.edge.length || res.cut.length || res.fade.length || res.tipsBad.length || res.seen.length || res.dangle.length || res.words.length || res.dead.length){ problems++; console.log(`${phone} · ${name}`); for (const o of res.low) console.log('   contrast: ' + o); for (const o of res.nav) console.log('   nav: ' + o); for (const o of res.foot) console.log('   screen: ' + o); for (const o of res.words) console.log('   words: ' + o); for (const o of res.dead) console.log('   dead end: ' + o); for (const o of res.dangle) console.log('   line break: ' + o); for (const o of res.seen) console.log('   see-through: ' + o); for (const o of res.tipsBad) console.log('   tooltip: ' + o); for (const o of res.cut) console.log('   cut short: ' + o); for (const o of res.fade) console.log('   under the top fade: ' + o); for (const o of res.over) console.log('   overlap: ' + o); for (const o of res.edge) console.log('   edge: ' + o); for (const o of res.off) console.log('   off screen: ' + o);
        await p.screenshot({path: `${OUT}/${phone.replace(/ /g, '_')}_${name}.png`}); }
      else if (process.env.ALL) await p.screenshot({path: `${OUT}/${phone.replace(/ /g, '_')}_${name}.png`});
    }
    if (errs.length) console.log(phone, 'errors', errs);
    await c.close();
  }
  console.log(`tap targets between the floor and 44 CSS px: ${tapWarnAll} (warnings)`);
  console.log(problems ? `${problems} screens with problems` : 'no overlaps or clipped text', missing.size ? 'missing glyphs: ' + [...missing].join(' ') : '');
  await b.close();
})();
