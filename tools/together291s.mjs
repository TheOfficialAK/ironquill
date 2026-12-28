// Guilds together, scenario by scenario (iq-m5-291): each flow of M6.3 forced on a played guild and followed to its end.
// node tools/together291s.mjs [which=all] [v=0]; returns {name: {ok, why, lines}} for tools/police/together291.mjs.
import { playGuild } from './beastroad277.mjs';
import { fixTogether, answerPact, answerCall, openCall, pacts, TOG, togetherFaults, allyDefence, coalitionOf, mayCoalition } from '../src/sim/together.js';
import { roomView, hostJoint, jointSites, joinWithCompany, sendHeroes, partnerFor } from '../src/sim/waitroom.js';
import { dayNo, DAY, HOUR } from '../src/sim/realm.js';
import { launchRaid, proposeWarband, fixWar } from '../src/sim/warband.js';
import { answerBeast } from '../src/sim/beasts.js';
import { placeById } from '../src/sim/world.js';

const pick = (g, lv) => { const L = g.realm.rivals.list.filter(q => q.alive && !q.cult && q.heroes.length >= 4), near = q => Math.abs(q.heroes.reduce((a, h) => a + h.lv, 0)/q.heroes.length - lv); return L.sort((a, b) => near(a) - near(b) || a.id - b.id); };
function swearWith(g, q){ const T = fixTogether(g); q.stand = 40; T.offer = {id: q.id, name: q.name, at: g.clock, until: g.clock + 2*DAY, stand: 40}; return answerPact(g, true); }
const feedHas = (g, re, from) => g.realm.feed.filter(f => f.day >= from && re.test(f.text)).map(f => f.text);

export function scenario(name, o){
  o = o || {}; let st = {}, res = {ok: false, why: 'never set up', lines: []};
  const rank = name === 'coalition' ? 'A' : 'C', lv = name === 'coalition' ? 66 : 36;
  const hook = g => {
    const T = fixTogether(g); if (!T) return; const day = dayNo(g);
    if (!st.ally && day >= 2){ const q = pick(g, lv)[0]; if (q){ q.trip = null; const w = swearWith(g, q); st.ally = q.id; st.day0 = day; if (w) res.why = w; } }
    if (!st.ally) return; const q = g.realm.rivals.list.find(z => z.id === st.ally);
    if (name === 'hold' && !st.set && day >= 3){ const at = g.realm.trip && g.realm.trip.place; const P = at && placeById(at) ? at : 'town'; T.calls.push({n: ++T.n, k: 'hold', id: q.id, name: q.name, place: P, hours: 0, day: day + 2, at: g.clock, until: g.clock + 12*HOUR, answer: null}); answerCall(g, T.n, true); st.set = day; }
    if (name === 'caravan' && !st.set && g.realm.trip && g.realm.trip.phase === 'home' && g.realm.trip.place && g.realm.trip.place !== 'hall' && placeById(g.realm.trip.place)){ const from = g.realm.trip.place; const to = from === 'town' ? 'millbrook' : 'town';
      T.calls.push({n: ++T.n, k: 'caravan', id: q.id, name: q.name, from, to, hours: 8, at: g.clock, until: g.clock + DAY, answer: null}); answerCall(g, T.n, true); st.set = day; st.to = to; }
    if (name === 'defend' && !st.set && day >= 3){ q.trip = null; q.helping = 0; const plan = {by: -1, name: 'raiders', at: g.clock + 30*HOUR}; st.A = allyDefence(g, plan); st.set = day; }
    if (name === 'joint' && !st.set && day >= 3 && g.realm.trip && g.realm.trip.phase === 'home'){ const s = jointSites(g, 4).find(x => partnerFor(g, x)); if (s){ const w = hostJoint(g, s.id); st.set = day; st.site = s.id; st.w = w; } }
    if ((name === 'hunt' || name === 'send') && g.realm.beasts && g.realm.beasts.ask) answerBeast(g, 'pass', 'you');      // (let it go, so a rival posts its hunt)
    if (name === 'hunt' && !st.set){ const L = roomView(g).find(x => x.k === 'hunt' && !x.ours); if (L){ const w = joinWithCompany(g, L.n); if (!w || !/not at rest|could not be there|Raiders are coming/.test(w)){ st.set = day; st.w = w; st.L = L.title; } } }
    if (name === 'send' && !st.set){ const L = roomView(g).find(x => x.k === 'hunt' && !x.ours && x.sendable.length); if (L){ st.w = sendHeroes(g, L.n, L.sendable.slice(0, 2)); st.set = day; st.L = L.title; } }
    if (name === 'coalition' && !st.set && day >= 3){ const N = pick(g, lv).find(z => z.id !== q.id); if (N){ N.stand = -80; N.trip = null; st.N = N.id; q.trip = null; q.helping = 0; st.may = mayCoalition(g, N); st.coal = coalitionOf(g, N).map(z => z.name); const P = proposeWarband(g, N, [], {coal: true}); st.size = P.size; st.allies = (P.allies || []).length; st.w = launchRaid(g, N, {coal: true}); st.set = day; } }
    for (const f of togetherFaults(g)) (st.faults || (st.faults = [])).push(f);
  };
  const out = playGuild(o.k || 0, o.days || 24, {rank, level: lv, hook, seed: o.seed || 4100}), g = out.g, T = fixTogether(g), from = st.day0 || 0;
  res.lines = (T.log || []).map(e => `${e.day} ${e.k} ${e.name || ''} ${e.what || ''}`); res.breaks = out.breaks.length; res.faults = st.faults || [];
  if (!st.ally){ res.why = 'no ally sworn'; return res; }
  if (name === 'pact'){ const q = g.realm.rivals.list.find(z => z.id === st.ally), gone = q && !q.alive && !T.log.some(e => e.id === st.ally && e.k === 'pactend');      /* (an ally that disbanded on its own luck held the pact to its end: the realm's rivals fold now and then, iq-m5-347) */
    res.ok = pacts(g).length >= 1 || !!gone; res.why = res.ok ? (gone ? 'sworn, held until the ally disbanded' : 'sworn') : 'no pact held'; }
  if (name === 'hold'){ const D = ((g.realm.dyn || {}).raids || []).filter(x => x.with); res.ok = D.length > 0; res.why = D.length ? `${D[0].held ? 'held' : 'lost'} with ${D[0].with}${T.log.some(e => /^Held/.test(e.what || '')) ? ', side by side' : ', the ally alone'}` : 'no held town'; }
  if (name === 'caravan'){ const L = T.log.filter(e => /merchant's wagons/.test(e.what || '')); res.ok = !!st.set && L.length > 0 && !T.caravan; res.why = L.length ? L[0].what : (st.set ? 'no caravan scene' : 'never in a town to set out from'); }
  if (name === 'defend'){ res.ok = (st.A || []).length > 0 && st.A[0].heroes.length >= TOG.defend.least; res.why = res.ok ? `${st.A[0].heroes.length} came` : 'no ally came'; }
  if (name === 'joint'){ const L = feedHas(g, /beside|together|joint run/i, from); res.ok = !st.w && T.log.some(e => e.k === 'shared' && /beside the «G», the haul|Worked .* beside/.test(e.what || '')); res.why = st.w || (res.ok ? 'shared' : 'the joint run never shared: ' + L.slice(-2).join(' | ')); }
  res.unset = !st.set;      /* (never came to the point: no chance in this realm, not a flow gone wrong) */
  if (name === 'hunt'){ res.ok = st.set && !st.w && (T.log.some(e => /Hunted|Stood/.test(e.what || '')) || feedHas(g, /hunt for .* is lost|is dead, brought down|broke away|take .*'s head/, from).length > 0); res.why = st.w || (st.set ? (res.ok ? 'hunted' : 'never fought') : 'no rival hunt the Company was free to join'); }
  if (name === 'send'){ res.ok = st.set && !st.w && T.log.some(e => /^Hunted/.test(e.what || '')) && !(g.realm.loans || []).some(L => L.kind === 'together'); res.why = st.w || (st.set ? (res.ok ? 'went and came home' : 'never home') : 'nobody to send'); }
  if (name === 'coalition'){ const W = fixWar(g); res.ok = st.set && !st.w && st.allies > 0; res.why = st.w || `may ${st.may}, with ${st.coal}, ${st.size} riders, ${st.allies} allied bands; record ${(W.record || []).slice(-2).map(e => e.kind + (e.won ? ' won' : '')).join(', ')}`; }
  return res; }
if (import.meta.url === `file://${process.argv[1]}`){
  const which = (process.argv[2] || 'all') === 'all' ? ['pact', 'hold', 'caravan', 'defend', 'joint', 'hunt', 'send', 'coalition'] : process.argv[2].split(','), v = +(process.argv[3] || 0);
  for (const w of which){ const t0 = Date.now(), R = scenario(w, {days: w === 'hunt' || w === 'send' ? 55 : 24}); console.log(`${R.ok ? 'OK  ' : 'FAIL'} ${w} (${Math.round((Date.now() - t0)/1000)} s): ${R.why}; breaks ${R.breaks}; faults ${R.faults.length}`); if (v) for (const l of R.lines.slice(-8)) console.log('    ' + l); }
}
