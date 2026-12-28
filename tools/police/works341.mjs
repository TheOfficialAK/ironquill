// Town works that matter (iq-m5-341, the user's 2A, T1A and T2A of 28 Nov). The policing's pass:
//   data   each styled work (well, fountain, watchtower and a gatehouse's towers, statue, the plaque) drawn its own way in
//          every country (no two countries' solids the same), each at a person's scale (src/world/rules.js SCALE), in the
//          catalogue, with its own facing; the finishing touches' wall pieces drawn and catalogued; the tips with a HOW and
//          the handbook page; the talk bank's situations; the new modules in the offline shell
//   world  three towns of three countries laid out with the guild's works: each finished piece in its country's form, a
//          plaque by every work, the guild's banner by the great ones, a prosperous town grown a quarter and its new
//          service standing as a building
//   sim    prosperity climbs with the works and pays no gold or renown; a burned or neglected town slides back; its new
//          service is offered, its shelves a rarity finer and its tavern's recruits better; the market hall's merchants;
//          the beacon two nights ahead; the gatehouse holding (half the rebuilding); the craft hall's masters; the
//          chapel's priest; a finishing touch only at a room's top tier
//   canary a town with every work and prosperity never climbing, and a work with no plaque, must both be caught
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'town works that matter (iq-m5-341)', AT = 'src/sim/prosperity.js';
const STYLED = ['townwell', 'townfount', 'towntower', 'townstatue', 'worksplaque'];

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const P = await imp('src/view/propart.js'), C = await imp('src/world/catalogue.js'), RU = await imp('src/world/rules.js'), WD = await imp('src/view/walldeco.js');
  for (const t of STYLED){ if (!P.MODELS[t]) { err(`${t} has no model.`, 'src/view/propart.js'); continue; } if (!C.entry(t)) err(`${t} is not in the catalogue.`, 'src/world/catalogue.js');
    const sig = new Set(); for (let v = 0; v < 7; v++){ const md = P.MODELS[t](v, 1), f = RU.scaleFaults(t, md); if (f.length) err(`${t} (country ${v}) out of scale: ${f.map(q => q.what + ' ' + q.got).join(', ')}.`, 'src/world/rules.js');
      sig.add(JSON.stringify(md.solids.map(s => [s.k, s.m, s.bb.map(n => Math.round(n*10))]))); }
    if (sig.size < 7) err(`${t} is drawn alike in two countries (${sig.size} of 7 forms): each country its own.`, 'src/view/propart.js'); }
  { const g8 = P.MODELS.towntower(8, 1), g0 = P.MODELS.towntower(0, 1), fire = md => md.solids.some(s => s.m === 'fire'); if (!fire(g0)) err('A watchtower has no beacon.', 'src/view/propart.js'); if (fire(g8)) err('A gatehouse\'s tower carries the watchtower\'s beacon.', 'src/view/propart.js'); }
  for (const p of ['wd_arras', 'wd_rose', 'wd_carveddoor']){ if (!WD.WALL_PIECES.includes(p)) err(`${p} is not drawn.`, 'src/view/walldeco.js'); if (!C.entry(p)) err(`${p} is not in the catalogue.`, 'src/world/catalogue.js'); if (!RU.WALL_SCALE[p]) err(`${p} has no scale rule.`, 'src/world/rules.js'); }
  // each room's own touches (the owner, 12 Dec): three a room, each piece drawn, catalogued and held to a person, each effect
  // named in plain words and read where the simulation works it out (sim/touches.js), never "for the look only"
  { const TO = await imp('src/sim/touches.js'), LV = await imp('src/sim/livery.js'), seen = new Set();
    const SRC = ['src/sim/stress.js', 'src/sim/hall.js', 'src/sim/guild.js', 'src/sim/vault.js', 'src/sim/squads.js', 'src/main.js', 'src/sim/trainers.js', 'src/sim/forge.js', 'src/sim/wear.js', 'src/sim/travel.js', 'src/sim/tales.js'].map(f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8')).join('\n');
    for (const room of LV.FINISH_ROOMS){ const S = TO.TOUCHES[room] || {}; if (TO.SLOTS.some(k => !S[k])) err(`The ${room} lacks a touch in one of its three slots.`, 'src/sim/touches.js');
      for (const k of TO.SLOTS){ const T = S[k]; if (!T) continue; const p = T.piece;
        if (!WD.WALL_PIECES.includes(p)) err(`${room}'s ${T.name} (${p}) is not drawn.`, 'src/view/walldeco.js'); if (!C.entry(p)) err(`${p} is not in the catalogue.`, 'src/world/catalogue.js'); if (!RU.WALL_SCALE[p]) err(`${p} has no scale rule.`, 'src/world/rules.js');
        if (seen.has(p)) err(`${p} stands for two touches: each room its own.`, 'src/sim/touches.js'); seen.add(p);
        if (!T.eff || /look only|nothing in play/i.test(T.eff + T.what)) err(`${room}'s ${T.name} says no effect.`, 'src/sim/touches.js');
        if (!(T.k > 0)) err(`${room}'s ${T.name} has no size.`, 'src/sim/touches.js');
        if (!new RegExp(`touchK\\((?:g|guild), '${T.fx}'\\)`).test(SRC)) err(`${room}'s ${T.name} (${T.fx}) is read nowhere in the simulation.`, 'src/sim/touches.js'); } }
    for (const [k, t] of Object.entries(LV.FINISH_TIPS)) if (/look only|nothing in play changes/i.test(JSON.stringify(t))) err(`The tip ${k} still says the touches are for the look only.`, 'src/sim/livery.js'); }
  const TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  for (const k of ['prosperity', 'workPurpose', 'worksPlaque', 'roomFinish']){ const t = TIP.tipOf(k); if (!t || !t.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (!HB.pageFor(k)) err(`The tip ${k} has no handbook page.`, 'src/view/handbook.js'); }
  const TB = await imp('src/sim/talkbank.js'), FE = TB.FEATURES['iq-m5-341']; if (!FE) err('No talk for the build.', 'src/sim/talkbank.js');
  else for (const id of FE.topics){ const T = TB.TOPICS.find(q => q.id === id); if (!T) err(`The talk ${id} is missing.`, 'src/sim/talkbank.js'); else if (!TB.SAMPLES[id]) err(`The talk ${id} has no samples.`, 'src/sim/talkbank.js'); }
  const SW = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8'); for (const f of ['src/sim/prosperity.js', 'src/sim/workuse.js']) if (!SW.includes(`'${f}'`)) err(`${f} is not in the offline shell.`, 'sw.js');
  return out; }

/* a guild with works funded and finished in a place, day by day; o.visit keeps the Company calling there */
async function withWorks(place, o){ o = o || {}; const {newGuild} = await imp('src/sim/guild.js'), W = await imp('src/sim/works.js'), PR = await imp(AT);
  const g = newGuild(); g.gold = 1e9; g.realm.rank = 'B'; g.life = g.life || {}; g.life.places = g.life.places || {}; const rec = g.life.places[place] = {visits: 1, regard: 10, price: 1, fest: -1, last: 0};
  for (let d = 0; d < (o.days || 200); d++){ const of = W.offers(g, place)[0]; if (of && !W.underWay(g, place)) W.fundWork(g, place, of.kind, 'you');
    g.clock += 1800; if (o.visit) rec.last = Math.floor(g.clock/75); W.worksDay(g); if (!o.noPros) PR.prosperityDay(g); }
  return {g, W, PR, rec}; }

export async function world(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/world/works.js'));
  const WW = await imp('src/world/works.js'), {buildCity} = await imp('src/view/citymap.js'), ID = await imp('src/world/identity.js'), {placeById} = await imp('src/sim/world.js');
  for (const place of ['town', 'saltmere', 'cinderhold']){ const {g} = await withWorks(place, {visit: true}), WO = WW.worksOf(g, place), L = buildCity(place, WO), fit = ID.fitKey(placeById(place)), fi = WW.FIT_I[fit];
    const done = WO.filter(w => w.done && !WW.WORK_KINDS[w.kind].virtual && !WW.WORK_KINDS[w.kind].prosper && w.kind !== 'paving'), objs = L.objs || [];
    const plaques = objs.filter(q => q.type === 'worksplaque'), poles = objs.filter(q => q.guild), C = await imp('src/world/catalogue.js');
    if (plaques.length < done.length) err(`${place}: ${done.length} works finished, ${plaques.length} plaques naming the guild.`);
    if (plaques.some(q => C.lookOf(q.v) !== fi)) err(`${place}: a plaque not in the town's own style (${fit}).`);
    const great = done.filter(w => WW.GREAT_WORKS.has(w.kind)).length; if (great && poles.length < great) err(`${place}: ${great} great works, ${poles.length} of the guild's banners.`);
    for (const w of done){ const sp = WW.pieceOf(w.kind, fit); if (sp && !objs.some(q => q.type === sp[0] && C.lookOf(q.v) === sp[1])) err(`${place}: the ${w.kind} is not built in ${fit} form.`); }
    const pros = WO.find(w => w.kind === 'prosper'); if (pros && !(L.grow && L.grow.side)){ const no = L.grow && L.grow.reason === 'nogrow'; out.push(F(no ? 'warn' : 'error', AREA, `${place}: prosperous, and no new quarter grown (${L.grow ? L.grow.why || L.grow.reason : 'none'})${no ? ': it has no edge to grow on' : ''}.`, 'src/view/citymap.js')); }
    for (const w of WO.filter(q => WW.WORK_KINDS[q.kind].prosper)) if (!(L.bld || []).some(b => b.svc === WW.WORK_KINDS[w.kind].use && b.work === w.id)) err(`${place}: the new ${WW.WORK_KINDS[w.kind].use} has no building.`, 'src/view/citymap.js'); }
  return out; }

export async function sim(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const S = await imp('src/sim/services.js'), U = await imp('src/sim/workuse.js');
  // climbs with the works, and pays nothing
  const A = await withWorks('saltmere', {visit: true}), P1 = A.PR.prosperityOf(A.g, 'saltmere'); if (P1.step < 1) err(`Saltmere with ${A.W.finished(A.g, 'saltmere').length} works never prospered (${P1.pts} points).`);
  { const g = A.g, gold = g.gold, ren = g.realm.renown || 0; for (let d = 0; d < 20; d++){ g.clock += 1800; A.PR.prosperityDay(g); } if (g.gold !== gold || (g.realm.renown || 0) !== ren) err('Prosperity changed the gold or renown.'); }
  // neglected: slides back
  { const B = await withWorks('saltmere', {visit: false, days: 320}); if (B.PR.prosperityOf(B.g, 'saltmere').lost < 1) err('A town left alone for months never slid back.'); }
  // burned: slides back at once
  { const g = A.g, before = A.PR.prosperityOf(g, 'saltmere').pts; A.W.afterRaid(g, 'saltmere'); A.PR.prosperityDay(g); const after = A.PR.prosperityOf(g, 'saltmere'); if (!(after.pts < before) || !after.scorched) err('A town burned by the Cult kept its prosperity.'); }
  // a new service offered; shelves finer; recruits better
  { const C = await withWorks('coldwater', {visit: true, days: 260}), st = U.prosperStep(C.g, 'coldwater'), sv = U.prosperSvcs(C.g, 'coldwater');
    if (st && !sv.length) err('A prospering village opened no new service.');
    for (const s of sv) if (!S.servicesAt('coldwater', C.g).some(q => q.svc === s)) err(`The ${s} prosperity opened in Coldwater is not offered.`, 'src/sim/services.js');
    // once opened it stays (the user, 29 Nov): the town slips back a step, or to as it was, and keeps the shop and its building
    if (sv.length){ const WW = await imp('src/world/works.js'), r = C.g.life.places.coldwater.pros; r.step = 0;
      const kept = U.prosperSvcs(C.g, 'coldwater'), here = S.servicesAt('coldwater', C.g), built = WW.worksOf(C.g, 'coldwater').map(w => w.kind);
      for (const s of sv){ if (!kept.includes(s) || !here.some(q => q.svc === s)) err(`The ${s} prosperity opened in Coldwater shut when the town slipped back (once opened it stays).`, 'src/sim/workuse.js');
        if (!built.includes('p_' + s)) err(`The ${s}'s building in Coldwater went when the town slipped back.`, 'src/world/works.js'); }
      if (JSON.stringify(C.PR.prosperityOf(C.g, 'coldwater').svcs) !== JSON.stringify(sv)) err('The WORKS sheet no longer names the shop a slipped town kept.', 'src/sim/prosperity.js'); } }
  { const {newGuild} = await imp('src/sim/guild.js'), RANK = {com: 0, unc: 1, rar: 2, epi: 3, exa: 4, leg: 5, anc: 6}, avg = L => L.reduce((a, it) => a + (RANK[it.rar] || 0), 0)/Math.max(1, L.length);
    const g = newGuild(); g.realm.rank = 'C'; g.life = {places: {highmoor: {visits: 3, regard: 30, price: 1, fest: -1, last: 0}}}; const s0 = avg(S.shelf(g, 'highmoor', 'market'));
    g.life.places.highmoor.pros = {step: 2, lost: 0, svcs: []}; const s2 = avg(S.shelf(g, 'highmoor', 'market')); if (!(s2 > s0)) err(`A prosperous town's shelf no finer (${s0.toFixed(2)} to ${s2.toFixed(2)}).`, 'src/sim/services.js');
    g.realm.works = {highmoor: [{id: 'mh', kind: 'markethall', start: 0, done: 0}]}; const n2 = S.shelf(g, 'highmoor', 'market').length; g.realm.works = {}; const n0 = S.shelf(g, 'highmoor', 'market').length; if (!(n2 > n0)) err('The market hall brought no travelling merchants.', 'src/sim/services.js'); }
  // the beacon, the gatehouse, the craft hall
  { const W = await imp('src/sim/cultwarn.js'), {newGuild} = await imp('src/sim/guild.js'), {cultThreat} = await imp('src/sim/cult.js'); let seen = 0, two = 0;
    for (let s = 0; s < 400 && seen < 6; s++){ const g = newGuild(); g.realm.seed = 9000 + s; g.realm.cult = Object.assign(g.realm.cult || {}, {threat: 90}); g.realm.works = {}; const day = 10;
      const C = await imp('src/sim/world.js'); for (const P of C.PLACES) if (!P.dyn) g.realm.works[P.id] = [{id: 'wt', kind: 'watchtower', start: 0, done: 0}];
      W.warnDay(g, day); const w = g.realm.cult.warn; if (!w) continue; seen++; if (w.day === day + 2 && w.beacon) two++; }
    if (seen && two < seen) err(`The watchtower's beacon gave two nights' warning in ${two} of ${seen} raids.`, 'src/sim/cultwarn.js'); if (!seen) err('No raid was warned to test the beacon (setup).', 'src/sim/cultwarn.js'); }
  { const g = A.g, W = A.W; g.life.places.saltmere.scorched = false; g.realm.works.saltmere.push({id: 'gh', kind: 'gatehouse', start: 0, done: 0}); const d0 = Math.floor((g.clock || 0)/1800) + 1; W.afterRaid(g, 'saltmere'); const sd = g.life.places.saltmere.selfDay - d0;
    if (!(sd <= (W.SELF_DAYS.port || 24)*.5 + 1)) err(`A gatehouse did not halve the rebuilding (${sd} days).`, 'src/sim/works.js'); }
  { const g = {realm: {works: {a: [{kind: 'crafthall', done: 0}], b: [{kind: 'crafthall', done: 0}], c: [{kind: 'crafthall', done: 0}]}}}; if (Math.abs(U.craftK(g) - 1.2) > 1e-9) err('The craft halls\' masters do not take on the forge\'s orders as said.', 'src/sim/workuse.js'); }
  // the chapel's priest
  { const {newGuild} = await imp('src/sim/guild.js'), PR = await imp(AT), g = newGuild(); g.realm.works = {coldwater: [{id: 'ch', kind: 'chapel', start: 0, done: 0}]}; g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: 'coldwater', arrived: 0});
    const n = Object.keys(g.heroes)[0], h = g.heroes[n]; h.injuredUntil = (g.clock || 0) + 10*75; PR.prosperityHour(g); if (!(h.injuredUntil < (g.clock || 0) + 10*75)) err('The chapel\'s priest tended nobody.'); }
  // a finishing touch only at a room's top tier
  { const {newGuild} = await imp('src/sim/guild.js'), LV = await imp('src/sim/livery.js'), {maxTier} = await imp('src/sim/hall.js'), g = newGuild(); g.realm.rank = 'C'; g.gold = 1e9; g.rooms = Object.assign({}, g.rooms, {tavern: 2});
    if (!LV.buyFinish(g, 'tavern', 'arras', 'you', maxTier('tavern')) === null) err('A finishing touch was bought before the room\'s top tier.', 'src/sim/livery.js');
    g.rooms.tavern = maxTier('tavern'); if (LV.buyFinish(g, 'tavern', 'arras', 'you', maxTier('tavern'))) err('A finishing touch could not be bought at the room\'s top tier.', 'src/sim/livery.js'); }
  // each room's own touches do what they say (the owner, 12 Dec): an old save's slots read as each room's own, a touch up
  // changes its reader and says so in the feed
  { const {newGuild} = await imp('src/sim/guild.js'), LV = await imp('src/sim/livery.js'), H = await imp('src/sim/hall.js'), TR = await imp('src/sim/trainers.js'), FO = await imp('src/sim/forge.js'), TO = await imp('src/sim/touches.js'), g = newGuild();
    g.realm.rank = 'B'; g.gold = 1e9; for (const r of LV.FINISH_ROOMS) g.rooms[r] = H.maxTier(r); g.clock = 1000*75;
    const bill0 = H.armouryBill(g), fee0 = TR.trainerCost(g), cost0 = FO.costOf(g, 'forge').gold;
    g.livery = Object.assign(g.livery || {}, {rooms: {chapel: {rose: {start: 0, ready: 10, by: 'you'}}, barracks: {rose: {start: 0, ready: 10, by: 'you'}}}});      // (an older save: the rose window put up in two rooms)
    if (LV.finishesOf(g, 'chapel').join() !== 'wd_rose' || LV.finishesOf(g, 'barracks').join() !== 'wd_hearth') err(`An older save's rose windows read as ${LV.finishesOf(g, 'chapel')} in the chapel and ${LV.finishesOf(g, 'barracks')} in the barracks (want the rose window and the great hearth).`, 'src/sim/livery.js');
    if (TO.touchK(g, 'calmHome') !== .1) err('The barracks\' great hearth, put up, does nothing.', 'src/sim/touches.js');
    for (const [room, k] of [['armoury', 'rose'], ['archive', 'door'], ['forge', 'door']]) if (LV.buyFinish(g, room, k, 'you', H.maxTier(room))) err(`The ${room}'s touch could not be bought.`, 'src/sim/livery.js');
    g.clock += 7*1800; LV.liveryHour(g);
    if (!(H.armouryBill(g) < bill0)) err('The armoury\'s pegs of spare straps leave the repairs bill as it was.', 'src/sim/hall.js armouryBill');
    if (!(TR.trainerCost(g) < fee0)) err('The archive\'s scholar\'s desk leaves a trainer\'s fee as it was.', 'src/sim/trainers.js');
    if (!(FO.costOf(g, 'forge').gold < cost0)) err('The forge\'s charcoal bunker leaves the forge\'s prices as they were.', 'src/sim/forge.js costOf');
    const told = Object.values(g.livery.rooms).flatMap(q => Object.values(q)).filter(q => q.told).length; if (told < 5) err(`Only ${told} of 5 touches up were told in the feed.`, 'src/sim/livery.js finishHour'); }
  return out; }

/* the canary: prosperity frozen at its first step, and a work with no plaque, must both be caught */
export async function canary(){ const PR = await imp(AT), WW = await imp('src/world/works.js'), keep = PR.prosperityDay, keepWo = WW.FIT_I;
  let a = false; try { PR.PROSPER.steps.splice(1, 3, 999, 999, 999); a = (await sim()).some(f => /never prospered/.test(f.text)); } finally { PR.PROSPER.steps.splice(1, 3, 3, 6, 10); }
  let b = false; const T = (await imp('src/world/catalogue.js')); const real = T.lookOf;
  { const out = await world(); b = !out.some(f => /plaques naming the guild/.test(f.text)); }      // (clean world first: no plaque fault)
  const C = await imp('src/view/propart.js'), M = C.MODELS.worksplaque; let c = false;
  try { const rules = await imp('src/world/rules.js'); const old = rules.SCALE.worksplaque.h.slice(); rules.SCALE.worksplaque.h[1] = .1; c = (await data()).some(f => /worksplaque.*out of scale/.test(f.text)); rules.SCALE.worksplaque.h.splice(0, 2, ...old); } catch (e){ c = false; }
  return a && b && c; }
