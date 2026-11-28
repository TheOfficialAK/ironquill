// Renown made visible (L1A) and the livery in the Guild Quarter (iq-m5-345, the user, 28 Nov). The policing's pass:
//   data   the colours' tips with a HOW and a handbook page; colours.js and guildlivery.js in the offline shell; the new wall
//          pieces in the catalogue and the wall scale; the talk's three situations under FEATURES['iq-m5-345']
//   sim    every effect small and capped: the haggle never past 3 in a hundred, the road's dangers never below four fifths
//          nor a hated guild's block past a third more, the home lift never past four hundredths (half while marred);
//          nothing below rank D; new colours known three tenths as well and back to whole over six weeks; reading the
//          colours never writes the save; the admirer only where the colours show, and the other recruits unchanged by it
//   canary a haggle past the cap, and colours read before rank D, must be caught
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'renown made visible (iq-m5-345)', AT = 'src/sim/colours.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const C = await imp(AT), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js');
  for (const k of Object.keys(C.COLOUR_TIPS)){ const t = TIP.tipOf(k); if (!t || !t.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (!HB.pageFor(k)) err(`The tip ${k} has no handbook page.`, 'src/view/handbook.js'); }
  const SW = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8');
  for (const f of [AT, 'src/view/guildlivery.js']) if (!SW.includes(`'${f}'`)) err(`${f} is not in the offline shell.`, 'sw.js');
  const CAT = fs.readFileSync(new URL('../../src/world/catalogue.js', import.meta.url), 'utf8'), RU = await imp('src/world/rules.js');
  for (const p of ['wd_standard', 'wd_livery']){ if (!CAT.includes(p)) err(`${p} is not in the catalogue.`, 'src/world/catalogue.js'); if (!RU.WALL_SCALE[p]) err(`${p} has no wall scale.`, 'src/world/rules.js'); }
  const FE = TB.FEATURES['iq-m5-345']; if (!FE) err('No talk answers iq-m5-345.', 'src/sim/talkbank.js');
  else for (const id of FE.topics){ const T = TB.TOPICS.find(t => t.id === id); if (!T) err(`The talk situation ${id} is missing.`, 'src/sim/talkbank.js'); else if (!TB.SAMPLES[id]) err(`The talk situation ${id} has no samples.`, 'src/sim/talkbank.js'); }
  return out; }

/* a guild at a rank, a town at a regard, decor pieces up, colours changed some days ago (null: never) */
async function guildAt(rank, o = {}){ const {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js');
  const g = newGuild(); g.realm.rank = rank; g.rank = rank; if (!g.realm.rivals) freshRivals(g.realm); g.clock = 400*1800;
  const H = Math.floor(g.clock/75), D = {}; for (const k of ['lanes', 'flowers', 'lamps', 'cases', 'standard', 'extra1', 'extra2'].slice(0, o.decor || 0)) D[k] = {ready: 0};
  g.livery = {cols: o.since == null ? null : ['#7a1e2a', '#e8c25a'], since: o.since == null ? null : H - o.since*24, pend: null, decor: D};
  const L = g.life || (g.life = {}); L.places = L.places || {}; L.places.saltmere = Object.assign(L.places.saltmere || {}, {regard: o.regard == null ? 90 : o.regard});
  if (o.hated && g.realm.rivals) for (const q of g.realm.rivals.list) q.stand = -60;
  if (o.marred){ const R = g.realm.raids || (g.realm.raids = {}); R.after = {at: g.clock - 10, until: g.clock + 3600}; }
  return g; }

export async function sim(mode){
  const out = [], err = t => out.push(F('error', AREA, t, AT));
  const C = await imp(AT), SV = await imp('src/sim/services.js'), EV = { };
  if (mode === 'cap') C.COLOURS.price = .08;
  if (mode === 'early') C.COLOURS.rankFrom = -1;
  try {
    const top = await guildAt('S', {decor: 7, regard: 95}), low = await guildAt('E', {regard: 95}), mid = await guildAt('C', {regard: 35});
    const before = JSON.stringify(top);
    const p = C.colourPrice(top, 'saltmere'), sT = C.show(top, 'saltmere'), sL = C.show(low, 'saltmere'), sM = C.show(mid, 'saltmere');
    if (p < 1 - .03 - 1e-9) err(`Heroes in livery haggle past the cap: a price of ${p.toFixed(3)} (at most 3 in a hundred off).`);
    if (sL > 0 || C.seen(low) > 0 || C.colourPrice(low, 'saltmere') < 1) err('The colours are read below rank D.');
    if (!(sT > sM && sM > 0)) err(`The colours do not show more with rank and regard (S at Heroes ${sT.toFixed(2)}, C at Friends ${sM.toFixed(2)}).`);
    if (C.decorCount(top) > C.COLOURS.decorMax) err('More decor counted than the cap.');
    const lift = C.homeLift(top); if (!(lift > 0 && lift <= .04 + 1e-9)) err(`The decor's lift at home is ${lift} (more than nothing, at most four hundredths).`);
    const mar = await guildAt('S', {decor: 7, marred: true}); if (!(C.homeLift(mar) <= lift*.5 + 1e-9)) err('A raid\'s marks do not halve the decor\'s lift.');
    const amb = {id: 'ambush', danger: true}, blk = {id: 'rivalblock', danger: true}, calm = {id: 'pedlar'};
    const kA = C.colourRoadK(top, amb); if (!(kA < 1 && kA >= .8 - 1e-9)) err(`A famous guild's ambushes weigh ${kA.toFixed(2)} (below 1, never below .8).`);
    if (C.colourRoadK(top, calm) !== 1) err('The colours weigh on a road event that is no danger.');
    const hat = await guildAt('S', {hated: true}), kH = C.colourRoadK(hat, blk); if (!(kH > C.colourRoadK(top, blk) && kH <= 1.33 + 1e-9)) err(`A hated guild's road block weighs ${kH.toFixed(2)} (more than a liked one's, at most 1.33).`);
    const fresh = await guildAt('S', {since: 0}), learnt = await guildAt('S', {since: 50}), half = await guildAt('S', {since: 21});
    const kf = C.knownK(fresh), kh = C.knownK(half), kl = C.knownK(learnt);
    if (Math.abs(kf - .3) > .01 || !(kh > kf && kh < 1) || kl !== 1) err(`New colours are not learnt as signed off (${kf.toFixed(2)}, ${kh.toFixed(2)}, ${kl.toFixed(2)}: .3, between, 1).`);
    for (const g of [top, low, mid, fresh]){ C.seen(g); C.show(g, 'saltmere'); C.colourPrice(g, 'saltmere'); C.homeLift(g); C.seenLine(g); }
    if (JSON.stringify(top) !== before) err('Reading the colours wrote the save.');
    // the admirer: only where the colours show, the other recruits as before
    { let withA = 0, wrong = 0, other = 0; const P = 'saltmere';
      for (let w = 0; w < 60; w++){ const gT = await guildAt('S', {regard: 95}), gN = await guildAt('S', {regard: 0}); gT.clock = gN.clock = (400 + w*3)*1800;
        const svc = ((SV.servicesAt(P) || []).find(s => s.svc === 'tavern') || {}).svc; if (!svc) { err('Saltmere has no tavern for recruits.'); break; }
        const A = SV.recruitsAt(gT, P, svc), N = SV.recruitsAt(gN, P, svc), p0 = C.COLOURS.admire.p; C.COLOURS.admire.p = 0; const A0 = SV.recruitsAt(gT, P, svc); C.COLOURS.admire.p = p0;
        if (A.some(r => r.admires)) withA++; if (N.some(r => r.admires)) wrong++;
        const a0 = A.filter(r => !r.admires).map(r => r.name + r.cls + r.lv).join(), n0 = A0.map(r => r.name + r.cls + r.lv).join(); if (a0 !== n0) other++; }
      if (!withA) err('No admirer ever came where the colours show in full.');
      if (wrong) err(`An admirer came where nobody knows the colours (${wrong} times).`);
      if (other) err(`The admirer changed the other recruits (${other} windows).`); }
  } finally { if (mode === 'cap') C.COLOURS.price = .03; if (mode === 'early') C.COLOURS.rankFrom = 1; }
  return out; }

export async function canary(){ const a = await sim('cap'), b = await sim('early');
  return a.some(f => f.sev === 'error' && /past the cap/.test(f.text)) && b.some(f => f.sev === 'error' && /below rank D/.test(f.text)); }
if (import.meta.url === `file://${process.argv[1]}`) (async () => { const r = (await data()).concat(await sim()); for (const f of r) console.log(f.sev.padEnd(5), f.text); console.log('canary caught:', await canary()); process.exit(r.some(f => f.sev === 'error') ? 1 : 0); })();
