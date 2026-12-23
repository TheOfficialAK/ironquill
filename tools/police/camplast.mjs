// the forward camp lasts and grows (24 Dec, the user: "the forward base needs more use ... and longer than the 4 days life
// span so we don't keep returning south"; "any threat calls back the company? that's dumb"):
//   stands   a camp with work in its country is still there a week after the Company went home, packs up only once that
//            work has been gone some days, and stays when told to
//   grows    its three pieces are placed at every camp, on the same ground while raised and after, nothing else moved
//   calls    a raid scouted or under way never calls the Company home; only a yes does (sim/trip.js callCompanyHome)
//   teacher  a hired trainer rides out to a camp a month old, teaches one of the Company there and goes home
//   order    KEEP IT STANDING, LET IT GO WHEN DONE and PACK UP do what they say; an older save's camp plays on
// Its canary: the old four idle days, the old call by any raid must both be caught.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'the forward camp lasts and grows', at = 'src/sim/camps.js';
const imp = f => import(ROOT + '/src/' + f);
export async function sim(bent = {}){
  const CA = await imp('sim/camps.js'), CO = await imp('sim/company.js'), TR = await imp('sim/trip.js'), out = [], say = (m, f = at) => out.push(F('error', A, m, f));
  const was = CA.CAMP_TUNE.idle; if (bent.idle) CA.CAMP_TUNE.idle = bent.idle;
  try {
    const {g, advance, M} = await player(4100), { HOUR, DAY, dayNo } = M.Re;
    while (!CA.theCamp(g) && dayNo(g) < 40){ const Q = g.realm.campAsk; if (Q && !Q.answer) CA.answerCamp(g, true); advance(HOUR); }
    const C = CA.theCamp(g); if (!C){ say('No forward camp went up in 40 days: the check cannot set up its case.'); return out; }
    for (const k of ['runs', 'stage', 'stageAt', 'up', 'dry', 'keep', 'lookDay']) delete C[k];      // (as an older save has it)
    // the Company sat at the hall for ten days, the camp's hour called on its own: it waits for them
    const T = Object.assign({}, g.realm.trip), clock = g.clock, day0 = dayNo(g); Object.assign(g.realm.trip, {phase: 'home', place: 'hall', dest: null, site: null, readyAt: clock + 60*DAY}); g.gold = 1e6;
    const work = CA.campLeft(g, CO.fixCompany(g).members.reduce((a, n) => Math.max(a, g.heroes[n].lv), 1)); for (let h = 0; h < 10*24 && CA.theCamp(g); h++){ g.clock += HOUR; C.sup = 9; CA.campHour(g); }
    if (!work) say('There is no work near the camp on the day it went up: the check cannot set up its case.');
    if (!CA.theCamp(g)) say(`The camp packed up ${dayNo(g) - day0} days after the Company went home, its country still full of work (${(g.realm.lastCamp || {}).why}).`);
    else {
      CA.campOrder(g, 'keep'); C.dry = dayNo(g) - 99; C.last = -99*DAY; g.clock += HOUR; C.sup = 9; CA.campHour(g); if (!CA.theCamp(g)) say('A camp told to stay packed up by itself.');
      if (CA.theCamp(g)){ CA.campOrder(g, 'free'); C.lookDay = dayNo(g); C.last = -99*DAY; CA.campHour(g); if (CA.theCamp(g)) say('A camp unused for weeks and let go never packs up.'); else { g.realm.camp = C; } CA.campOrder(g, 'pack'); if (CA.theCamp(g)) say('PACK UP leaves the camp standing.'); } }
    // whoever was brought out of a dungeon goes home from the camp as from a town (never kept with the Company for weeks)
    g.realm.camp = C; Object.assign(g.realm.trip, {phase: 'home', place: C.id}); const QD = await imp('sim/questdungeons.js'), L = QD.fixQD(g).list, q = {id: 9999, kind: 'rescue', src: 'probe:1', state: 'done', site: g.realm.trip.site || 'barrow', npc: {name: 'Probe Miller', role: 'a miller', look: 'tf_man_a', home: 'saltmere', at: 'company'}};
    L.push(q); QD.qdHour(g); if (q.npc.at === 'company') say('Someone rescued stays with the Company at the camp instead of going home.', 'src/sim/questdungeons.js qdHour'); L.splice(L.indexOf(q), 1); QD.fixQD(g).walk = QD.fixQD(g).walk.filter(w => w.q !== 9999);
    // a hired trainer rides out to a camp a month old, by the road, teaches there and leaves (sim/trainers.js)
    { const TN = await imp('sim/trainers.js'), CR = await imp('sim/couriers.js'), co = CO.fixCompany(g).members, clock1 = g.clock, C1 = {at: C.at, sup: C.sup}, rank = g.realm.rank, by = 'src/sim/trainers.js'; g.realm.rank = 'C'; g.gold = 1e6; C.packed = false; C.at = clock1 - 29*DAY; Object.assign(g.realm.trip, {phase: 'home', place: C.id, party: co.slice()});
      const cls = co.map(n => g.heroes[n].cls).find(c => TN.campPupils(g, c).length); delete (g.realm.tre || {}).trainer; if (!cls) say('Nobody of the Company could learn at a camp a month old: the check cannot set up its case.', by);
      else { const why = TN.hireTrainer(g, cls, 'you'); let rode = false, taught = [], gone = false; for (let h = 0; h < 40*24 && !gone && !why; h++){ g.clock += HOUR; CR.couriersHour(g); TN.trainersHour(g); const t = g.realm.tre.trainer; rode = rode || t.at === C.id; if (t.at) taught = t.taught.filter(n => co.includes(n)); gone = !!t.done; }
        if (why || !rode) say(`A hired trainer never rides out to a camp a month old (${why || 'stayed at the hall'}).`, by); else if (!taught.length) say('A trainer at the camp teaches nobody of the Company resting there.', by); else if (!gone) say('A trainer at the camp never goes home.', by); }
      g.clock = clock1; C.at = C1.at; C.sup = C1.sup; g.realm.rank = rank; delete g.realm.tre.trainer; }
    // a raid scouted, then under way, with the Company far from the hall
    g.clock = clock; g.realm.trip = T; const R = g.realm.raids = g.realm.raids || {}, called = () => (bent.call || CO.coCalled)(g), keep = [R.plan, R.live];
    R.plan = {by: 1, name: 'Probe', at: clock + 2*DAY, seen: clock}; if (called()) say('A raid scouted on the hall calls the Company home.', 'src/sim/company.js coCalled');
    R.live = {by: 1, start: clock}; if (called()) say('A raid under way calls the Company home.', 'src/sim/company.js coCalled'); [R.plan, R.live] = keep;
    TR.callCompanyHome(g, clock + 6*DAY); if (!CO.coCalled(g)) say('Your yes does not call the Company home.', 'src/sim/trip.js callCompanyHome');
    for (let h = 0; h < 5*24 && g.realm.trip.place !== 'hall'; h++) advance(HOUR); if (g.realm.trip.place !== 'hall') say('Called home by your yes, the Company is not at the hall five days on.', 'src/sim/trip.js callCompanyHome');
  } finally { CA.CAMP_TUNE.idle = was; }
  return out; }
export async function world(){ const out = [], say = m => out.push(F('error', A, m, 'src/view/campmap.js dressForward')), had = globalThis.document;
  const ctx = () => new Proxy({}, {get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (a, b, c, d) => { const w = c || a, h = d || b; return {data: new Uint8ClampedArray(w*h*4), width: w, height: h}; } : k === 'measureText' ? () => ({width: 5}) : () => ({addColorStop(){}})});
  globalThis.document = {createElement: () => ({getContext: ctx, width: 0, height: 0})};
  try { const { CampMap } = await imp('view/campmap.js'), { CAMP_STAGES } = await imp('sim/camps.js'), P = CAMP_STAGES.map(s => s.piece).filter(Boolean); let n = 0;
    for (const place of ['highmoor', 'saltmere', 'cinderhold', 'hrimgard', 'greywater']) for (const k of [0, 1]){ n++; const map = (stage, up) => new CampMap({id: 'camp:' + place, place, at: k*86000, stage, up});
      const rest = m => m.more.filter(o => !o.site).map(o => o.type + o.x + ',' + o.y).join(), first = map(0, 0), base = rest(first), full = map(P.length, P.length), spot = Object.fromEntries(full.more.filter(o => o.site).map(o => [o.site, o]));
      for (const p of P) if (!spot[p]) say(`The camp outside ${place} has no ground for its ${p}.`);
      if (rest(full) !== base) say(`What already stands at the camp outside ${place} moves as it grows.`); if (first.more.some(o => o.site)) say(`The camp outside ${place} is grown on its first day.`);
      const m = map(1, 0), b = m.more.find(o => o.site), s = spot[P[0]]; if (!b || !s || b.x < s.x || b.y < s.y || b.x >= s.x + (s.w || 1) || b.y >= s.y + (s.h || 1)) say(`The first piece at the camp outside ${place} is raised on other ground than it stands on.`);
      if (full.grownU.length < P.length) say(`Nobody can work at a piece of the grown camp outside ${place}.`); }
    out.push(F('info', A, `${n} camps grown to the full, every piece placed.`, 'src/view/campmap.js'));
  } finally { if (had === undefined) delete globalThis.document; else globalThis.document = had; }
  return out; }
export async function canary(){ const a = await sim({idle: 4}), b = await sim({call: g => !!(g.realm.raids.plan || g.realm.raids.live)}); return a.some(f => /packed up/.test(f.msg || f.text || JSON.stringify(f))) && b.filter(f => /calls the Company home/.test(JSON.stringify(f))).length >= 2 ? null : 'a camp struck after four days, or a raid that calls the Company home, goes by'; }
if (process.argv[1] && process.argv[1].endsWith('camplast.mjs')){ for (const f of [...await sim(), ...await world()]) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); }
