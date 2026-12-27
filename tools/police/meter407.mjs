// The fight's meter (the owner, 14 Dec: "for all battles like dungeons to have a temporary DPS/Healer rank like hunts do,
// then a summary at the end of the dungeon ... for Hunts or build dungeons, top 10 DPS if 4 or more squads"). The pass:
//   data   its tips with a HOW and the handbook's page; both its modules in the offline shell; the meter's pure reads:
//          the Master Emeritus never ranked, the top ten only with four parties or more, other guilds' totals apart
//   sim    a seeded dungeon and a seeded great beast's fight: the tally kept, every total whole and never below 0, the
//          summary naming who did the most harm, the feed's line; each played again with the meter off ends exactly
//          alike (the tally is read only); a hunt of four parties ranks ten, a dungeon with three guilds beside the
//          Company ranks ten, the Company alone five
import { F } from './lib.mjs';
import fs from 'fs';
if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      // (run alone in node: the art module asks for one)
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the fight\'s meter', AT = 'src/sim/meter.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT)), M = await imp(AT), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  for (const k of Object.keys(M.METER_TIPS)){ const t = TIP.tipOf(k); if (!t || !t.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (!HB.pageFor(k)) err(`The tip ${k} leads to no handbook page.`, 'src/view/handbook.js KEY_PAGE'); }
  const sw = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8'); for (const f of [AT, 'src/view/fightmeter.js']) if (!sw.includes(`'${f}'`)) err(`${f} is not in the offline shell.`, 'sw.js');
  // the pure reads, on a made-up run
  const hero = (id, name, o) => Object.assign({id, name, team: 0}, o || {});
  { const run = {heroes: [hero(1, 'Alastair', {emeritus: true}), hero(2, 'Brann')], foes: [], tal: {d: {1: 900, 2: 50}, h: {1: 40}, t: {}, g: {}}};
    const R = M.meterOf(run); if (R.dmg.some(r => r.name === 'Alastair') || R.heal.some(r => r.name === 'Alastair')) err('The Master Emeritus is ranked on the meter.');
    if (!R.dmg.length || R.dmg[0].name !== 'Brann') err('The meter does not rank the one hero who did harm.');
    const Q = M.meterOf(Object.assign({raid: {}}, run)); if (!Q.dmg.length || Q.dmg[0].name !== 'Alastair') err('A raid on the hall does not rank the Master Emeritus by the harm he did (422).'); }
  /* (422, the user: "make sure his name is always visible and in a different colour") his name's colour is nobody else's, and
     among names crowded together his is laid first, where he stands */
  { if (typeof globalThis.Image === 'undefined') globalThis.Image = class {}; const W = await imp('src/view/world.js'), E = await imp('src/view/emeritusart.js'), P = await imp('src/sim/parties.js'), {textWidth} = await imp('src/gfx/font.js'), src = fs.readFileSync(new URL('../../src/sim/rivals.js', import.meta.url), 'utf8');
    const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i])), riv = JSON.parse((src.match(/^const COLS = (\[\[.*\]\]);/m) || [0, '[]'])[1].replace(/'/g, '"'));
    if (!riv.length) err('The rival guilds\' colours could not be read, so Alastair\'s name colour is not checked.');
    for (const c of [W.OWN_GOLD, '#f2dca0', '#9ec8e8', ...riv.flatMap(q => [P.tagColOf(q), q[1]])]) if (far(E.EM_NAME, c) < 60) err(`Alastair's name is drawn in ${E.EM_NAME}, too near another name's ${c}.`, 'src/view/emeritusart.js');
    const N = [{x: 50, y: 50, text: 'Brann', above: true}, {x: 50, y: 48, text: 'Alastair', above: true, keep: true}], L = W.stackNames(N, 2, textWidth); if (L[0].l.text !== 'Alastair' || L[0].y0 !== 86) err('Alastair\'s name gives way to another\'s.', 'src/view/world.js stackNames'); }
  { const H = [hero(1, 'Brann'), hero(2, 'Wren')]; for (let a = 0; a < 3; a++) for (let i = 0; i < 4; i++) H.push(hero(10 + a*4 + i, `Ally${a}${i}`, {ally: 'r' + a, guild: 'Guild ' + a}));
    const run = {heroes: H, foes: [], tal: {d: Object.fromEntries(H.map(h => [h.id, 10 + h.id])), h: {}, t: {}, g: {}}};
    if (M.topOf(run) !== 10) err(`A dungeon with three guilds beside the Company ranks ${M.topOf(run)}, not ten.`);
    if (M.topOf({heroes: H.slice(0, 2).concat(H.slice(2, 6)), foes: []}) !== 5) err('A dungeon with one guild beside the Company does not rank five.');
    const R = M.meterOf(run); if (R.guilds.length !== 4 || !R.guilds[0].ours) err(`The meter's guild totals are ${R.guilds.length} with ours ${R.guilds[0] && R.guilds[0].ours ? 'first' : 'not first'}, not four with ours first.`);
    if (M.meterOut(run).dmg.length !== 10) err('The summary of four parties keeps other than ten.'); }
  /* (437, the user, 26 Dec: "show current battle when in battle then show total when not/end of dungeon") the dungeon's table by its own clock: the total, this
     fight's own numbers from its first moment, held through a lull, the total again after it and once it is over, its head saying which */
  { const V = await imp('src/view/fightmeter.js'), {textWidth} = await imp('src/gfx/font.js'), was = globalThis.performance; let t = 1e6; Object.defineProperty(globalThis, 'performance', {value: {now: () => t}, configurable: true, writable: true});
    try { const run = {heroes: [hero(1, 'Brann'), hero(2, 'Wren')], foes: [], fightNo: 1, inFight: false, tal: {d: {1: 900, 2: 50}, h: {}, t: {}, s: {}, g: {}}}, see = ms => { let L; for (let e = t + ms; t < e; t += 50) L = V.linesOf(run, null, {whole: true, w: 103}); return L; }, top = L => L.find(l => /^1\. /.test(l.t)), at = (L, head, v, why) => { if (L[0].t !== head || !top(L) || top(L).v !== v) err(`${why} the dungeon's table reads ${L[0].t} with ${top(L) && top(L).v}, not ${head} with ${v}.`, 'src/view/fightmeter.js'); };
      at(see(2000), 'TOTAL', '900', 'Between fights'); run.fightNo = 2; run.inFight = true; run.talAt = {d: {1: 900, 2: 50}, h: {}, t: {}, s: {}}; run.tal.d = {1: 910, 2: 150}; const first = see(50); at(first, 'THIS FIGHT', '100', 'As a fight begins'); if (top(first).t !== '1. Wren') err('This fight\'s table keeps the whole run\'s order.', 'src/view/fightmeter.js');
      see(2000); run.inFight = false; at(see(600), 'THIS FIGHT', '100', 'In a lull'); at(see(1500), 'TOTAL', '910', 'After a fight'); run.fightNo = 12; run.inFight = true; run.talAt = {d: {1: 910, 2: 150}, h: {}, t: {}, s: {}}; run.tal.d = {1: 1000, 2: 200}; const L = see(2000); at(L, 'THIS FIGHT', '90', 'In a later fight'); if (textWidth(L[0].t) + textWidth(L[0].v) > 103 - 12) err('The head of this fight\'s table does not fit the map\'s width.', 'src/view/fightmeter.js');
      run.result = {}; at(see(2000), 'TOTAL', '1,000', 'At the dungeon\'s end'); } finally { Object.defineProperty(globalThis, 'performance', {value: was, configurable: true, writable: true}); } }
  out.push(...await order());
  if (M.mvpLine({dmg: [['Brin Ash', 10]], heal: [['Mira', 4]], took: []}, 'the Sunken Vault') !== 'Brin did the most harm in the Sunken Vault; Mira kept them standing.') err('The feed\'s line from the meter reads wrong.');
  return out; }

/* (the user's photo, 26 Dec: 438 above 441) two heroes neck and neck through a long fight, read every 50 ms: each list's
   numbers always run downwards, the leader's name does change, and no row changes and changes back inside a second */
export async function order(tables){ const out = [], V = await imp('src/view/fightmeter.js'), was = globalThis.performance; let t = 1e6; Object.defineProperty(globalThis, 'performance', {value: {now: () => t}, configurable: true, writable: true});
  try { const H = ['Brann', 'Wren', 'Odrin', 'Mira'].map((name, i) => ({id: i + 1, name, team: 0})), run = {heroes: H, foes: [], raid: {}, tal: {d: {1: 400, 2: 398, 3: 396, 4: 20}, h: {1: 90, 4: 91}, t: {1: 300, 2: 301}, s: {}, g: {}}}, lead = new Set(), slot = {}; let bad = null, flick = null;
    for (let k = 0; k < 900; k++){ t += 50; const w = Math.floor(k/9) % 3 + 1; if (k % 9 === 0){ run.tal.d[w] += 4 + k*7 % 13; run.tal.h[k % 2 ? 1 : 4] += 5; run.tal.t[k % 4 < 2 ? 1 : 2] += 6; }
      const L = (tables || V.linesOf)(run, null, {fight: false}); let last = null, i = 0; for (const l of L){ if (l.head){ last = null; continue; } if (l.v == null || l.k.startsWith('soak')) continue; const v = +String(l.v).replace(/,/g, ''); if (last != null && v > last) bad = bad || `${last} above ${v}`; last = v; }
      lead.add(L[1].k); for (; i < L.length; i++){ const S = slot[i] || (slot[i] = []); if (!S.length || S[S.length - 1][1] !== L[i].k + L[i].v){ if (S.length > 1 && S[S.length - 2][1] === L[i].k + L[i].v && t - S[S.length - 1][0] < 1000) flick = flick || L[i].t; S.push([t, L[i].k + L[i].v]); } } }
    if (bad) out.push(F('error', AREA, `The fight's meter reads out of order: ${bad}.`, 'src/view/fightmeter.js linesOf')); if (flick) out.push(F('error', AREA, `The fight's meter shows ${flick} and shows it again inside a second.`, 'src/view/fightmeter.js linesOf'));
    if (lead.size < 2) out.push(F('error', AREA, 'The meter\'s leader never changes in a fight where the lead does.', 'src/view/fightmeter.js linesOf')); } finally { Object.defineProperty(globalThis, 'performance', {value: was, configurable: true, writable: true}); }
  return out; }
/* its canary: rows kept in their first places while their numbers go on must be caught */
export async function canary(){ const V = await imp('src/view/fightmeter.js'); let first = null; return order((run, g, o) => { const L = V.linesOf(run, g, o); first = first || L.map(l => l.k); const by = new Map(L.map(l => [l.k, l])), d = {1: run.tal.d[1], 2: run.tal.d[2], 3: run.tal.d[3], 4: run.tal.d[4]}; return first.map(k => { const l = by.get(k), id = /:(\d)$/.exec(k); return l && id && /^#/.test(k) && +id[1] in d && l.vcol === '#ff9a8a' ? Object.assign({}, l, {v: String(d[+id[1]])}) : l; }).filter(Boolean); }); }

/* a dungeon played tick for tick, and a hunt, with the meter on or off: what each ends as */
async function dungeon(on, ticks){ const R = await imp('src/sim/run.js'), M = await imp(AT); M.METER.on = on;
  try { const run = R.newRun({seed: 7919}); for (let i = 0; i < ticks && !run.result; i++) R.step(run); return run; } finally { M.METER.on = true; } }
async function hunt(on, n, parties){ const R = await imp('src/sim/run.js'), M = await imp(AT), {KINDS, TIERS} = await imp('src/sim/beastdata.js'); M.METER.on = on;
  const k = 'greymaw' in KINDS ? 'greymaw' : Object.keys(KINDS)[0], K = KINDS[k], lv = TIERS[K.tier].lv, CLS = ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'knight', 'rogue', 'warlock', 'bard', 'cleric', 'knight', 'ranger'];
  const party = Array.from({length: n}, (_, j) => Object.assign({name: 'H' + j, cls: CLS[j], lv, gear: {}}, j >= 4 ? {ally: 'r' + Math.floor((j - 4)/4)} : {}));
  const o = {seed: 4243, id: 'beasthunt', map: K.fields[0], land: {terrain: 'farm', region: K.homes[0], beast: k}, level: lv, party, luck: 0, grade: TIERS[K.tier].grade, noMatch: true,
    foes: [{kind: 'wb_' + k, n: 1, at: 'set', bo: parties ? {parties} : undefined}], vars: {hero: party[0].name}};
  try { return R.resolveScene(o); } finally { M.METER.on = true; } }
const sig = r => r.heroes.map(h => `${h.x.toFixed(4)},${h.y.toFixed(4)},${h.hp}`).join('|') + ' ' + r.foes.map(f => `${f.x.toFixed(4)},${f.y.toFixed(4)},${f.hp}`).join('|') + ` ${r.slain} ${r.gold} ${r.floorIdx} ${r.tick}`;
const sane = T => ['d', 'h', 't'].every(k => Object.values(T[k] || {}).every(v => Number.isFinite(v) && v >= 0));

export async function sim(o){ const quick = !(o && o.full), out = [], err = t => out.push(F('error', AREA, t, AT)), M = await imp(AT);
  { const ticks = quick ? 9000 : 90000, a = await dungeon(true, ticks), b = await dungeon(false, ticks);
    if (!a.tal || !Object.keys(a.tal.d).length) err('A seeded dungeon played with no tally of the harm done.');
    else if (!sane(a.tal)) err('A dungeon\'s tally holds a total below 0 or not a number.');
    if (b.tal && Object.keys(b.tal.d).length) err('The meter switched off still kept a tally.');
    if (sig(a) !== sig(b)) err('A seeded dungeon ends differently with the meter on and off: the tally is not read only.');
    if (!(a.fightNo > 0) || !a.talAt) err('The dungeon\'s fights never marked where the meter\'s fight began.');
    const S = M.meterOut(a); if (!S || !S.dmg.length || !(S.dmg[0][1] > 0)) err('The dungeon\'s summary names nobody for the most harm.');
    if (S && M.topOf(a) !== 5) err('The Company alone in a dungeon ranks other than five.');
    if (S && !M.mvpLine(S, 'the dark')) err('The dungeon\'s summary gives the feed no line.');
    if (!quick && !(a.result && a.result.meter)) err('A played contract\'s result keeps no summary.'); }      /* (played to its own end, however long the way takes: at 40,000 steps it was cut off 1,641 short of it in 449) */
  { const a = await hunt(true, 12, 4), b = await hunt(false, 12, 4);
    if (!a.result || !a.result.meter) err('A great beast\'s fight ended with no summary on its result.');
    else { if (!a.result.meter.dmg.length) err('The hunt\'s summary names nobody for the most harm.'); if (a.result.meter.dmg.length > 10) err('The hunt\'s summary keeps more than ten.'); }
    if (!a.tal || !sane(a.tal)) err('A hunt\'s tally is missing, or holds a total below 0.');
    if (M.topOf(a) !== 10) err(`A hunt of four parties ranks ${M.topOf(a)}, not ten.`);
    if (JSON.stringify(Object.assign({}, a.result, {meter: null})) !== JSON.stringify(Object.assign({}, b.result, {meter: null})) || sig(a) !== sig(b)) err('A seeded hunt ends differently with the meter on and off.');
    if (!Object.values(a.tal.g).length || !a.result.meter.guilds.length) err('Another guild\'s hunters are not told apart on the hunt\'s meter.');
    const c = await hunt(true, 4, 0); if (M.topOf(c) !== 5) err(`The Company's own hunt ranks ${M.topOf(c)}, not five.`); }
  if (!out.length) out.push(F('info', AREA, 'A seeded dungeon and a hunt keep the tally, end alike with it off, and rank five or ten by the parties.', AT));
  return out; }

/* run alone: node tools/police/meter407.mjs */
if (import.meta.url === `file://${process.argv[1]}`){ const r = (await data()).concat(await sim()); for (const f of r) console.log(f.sev, f.text); console.log(r.some(f => f.sev === 'error') ? 'FAIL' : 'meter checks pass'); }
