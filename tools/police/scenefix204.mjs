// Checks for iq-m5-196, the user's points of 11 Nov (on the installed app):
//    4  "the mid travel instances should reflect based on the mode of travel, eg. if by coach i shouldn't suddenly be in
//       the instance on foot? and once done ... the instance should close by itself by fading off and have a small window
//       popup with the conclusion."
//    6  "when heroes are in town for a quest they seem to just stand in the quest building forever almost?"
//    9  "if the NPC is already at location it shouldn't still say 'on the way'"
//   12  "small details like 'holding a blade out' at the anvil smithy, when its ranger with a bow."
//   data   the road's events by how the Company travels (sim/events.js fitRide, pinRides): an event on a riverboat's or a
//          ship's leg moved to a leg on land, a journey all afloat with none but a story's step, a coach's leg met by
//          coach; a scene met by coach opens with the climb down (sim/run.js alightTime), one on foot as before; the
//          view's coach (view/sceneride.js) and the scene's own fade and closing card (main.js SCENE_FADE, hud.js
//          sceneToast); the words fitted to what is carried (view/kitwords.js): no weapon named that is not in the hand,
//          at the anvil, the butts, the grindstone or in the training yard's lines; "on the way" never once there
//          (view/perform.js arrived, view/hallmap.js doingOf)
//   sim    guilds played for weeks with gold for fares: every road event fires on the leg it was staged for (by coach
//          on a coach leg, never afloat)
//   live   heroes given each business done at a counter, a desk or a board (view/perform.js BIZ) in a town ticked
//          headless: never held at one spot in one pose much past the business, the card never "on the way" once there
// Run on its own: node tools/police/scenefix204.mjs [secs]
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/events.js', PF = 'src/view/perform.js', KW = 'src/view/kitwords.js';

function stubCanvas(){ if (globalThis.document && globalThis.document.__sf204) return;
  const ctx = () => new Proxy({}, {get: (t, k) => { if (k in t) return t[k]; if (k === 'getImageData' || k === 'createImageData') return (a, b, w, h) => ({data: new Uint8ClampedArray(Math.max(4, (w || a || 1)*(h || b || 1)*4)), width: w || a, height: h || b}); if (k === 'measureText') return () => ({width: 1}); if (k === 'canvas') return {width: 1, height: 1}; return () => ({addColorStop(){}}); }, set: (t, k, v) => { t[k] = v; return true; }});
  if (!globalThis.document) globalThis.document = {__sf204: true, createElement: () => ({width: 1, height: 1, getContext: ctx, style: {}})};
  if (!globalThis.Image) globalThis.Image = class { set src(v){} };
  if (!globalThis.window) globalThis.window = {addEventListener(){}, devicePixelRatio: 1};
  if (!globalThis.OffscreenCanvas) globalThis.OffscreenCanvas = class { constructor(w, h){ this.width = w; this.height = h; } getContext(){ return ctx(); } }; }
function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const WEAPON = /\b(blade|sword|arrows?|arrowheads?|bow|staff|shield|mace|axe|dagger|hatchet)\b/i;

export async function data(){
  const out = [], EV = await imp(AT), RUN = await imp('src/sim/run.js'), SC = await imp('src/sim/scene.js');
  // the road's events by the way the Company travels
  { const ev = (id, at) => ({id, at, res: {}}), legs = L => Object.assign([[0, 0], [1, 1]], {legs: L});
    const A = [ev('ambush', .5)]; EV.fitRide(A, legs([{mode: 'foot', t0: 0, t1: .3, l0: 0, l1: .3}, {mode: 'boat', t0: .3, t1: .8, l0: .3, l1: .8}, {mode: 'foot', t0: .8, t1: 1, l0: .8, l1: 1}]));
    if (A.length !== 1 || A[0].mode !== 'foot' || (A[0].at > .3 && A[0].at < .8)) out.push(F('error', 'road scenes', `An event that fell on a riverboat's leg was not moved to a leg on land (at ${A[0] && A[0].at}, ${A[0] && A[0].mode}).`, AT));
    const B = [ev('ambush', .4), ev('arc:main3', .6)]; EV.fitRide(B, legs([{mode: 'ship', t0: 0, t1: 1, l0: 0, l1: 1}]));
    if (B.length !== 1 || B[0].id !== 'arc:main3') out.push(F('error', 'road scenes', `A journey all afloat kept ${B.map(e => e.id).join(', ') || 'nothing'} (only a story's step, met ashore, should stay).`, AT));
    const C = [ev('toll', .5)]; EV.fitRide(C, legs([{mode: 'foot', t0: 0, t1: .2, l0: 0, l1: .1}, {mode: 'coach', t0: .2, t1: 1, l0: .1, l1: 1}]));
    if (C[0].mode !== 'coach') out.push(F('error', 'road scenes', 'An event on a coach\'s leg is not met by coach.', AT));
    // pinned: the share of the clock where the Company has travelled e.mf of the way, the halts before left out
    const span = 1000, D = [{id: 'a', at: .2, mf: .2, mode: 'foot', halt: 60}, {id: 'b', at: .5, mf: .5, mode: 'coach', halt: 40}];
    EV.fitScenes(D, span); EV.pinRides(D, span); const H = 100, mfAt = (e, prev) => (e.at*span - prev)/(span - H);
    if (Math.abs(mfAt(D[1], 60) - .5) > .002 || Math.abs(mfAt(D[0], 0) - .2) > .002) out.push(F('error', 'road scenes', `A road event fires off the leg it was staged for (${mfAt(D[0], 0).toFixed(3)} and ${mfAt(D[1], 60).toFixed(3)} of the way, staged .2 and .5).`, AT)); }
  // a scene met by coach opens with the climb down; on foot as before
  { const S = SC.SCENES.highwayman, party = ['knight', 'ranger', 'mage', 'cleric'].map((c, i) => ({name: 'H' + i, cls: c, lv: 5, gear: {}, traits: [], loadout: []}));
    const o = {seed: 77, id: 'highwayman', map: S.map, land: {terrain: 'farm', region: 'vellmarch'}, level: 5, party, luck: 1, branch: null, grade: 2, foes: S.foes({luck: 1, grade: 2}), npcs: [], vars: {}};
    const a = RUN.newScene(o), b = RUN.newScene(Object.assign({}, o, {ride: 'coach'})), w = b.scene.beats[0];
    if (!(w && w[0] === 'wait' && Math.abs(w[1] - RUN.alightTime(4)) < 1e-9) || b.scene.beats.length !== a.scene.beats.length + 1 || b.ride !== 'coach') out.push(F('error', 'road scenes', 'A scene met by coach does not open with the Company climbing down.', 'src/sim/run.js'));
    if (a.ride || a.scene.beats[0][0] === 'wait' && !(S.beats.any || S.beats.ok || [])[0]) out.push(F('error', 'road scenes', 'A scene on foot changed.', 'src/sim/run.js')); }
  // the view's coach, the fade and the closing card
  { const M = read('src/main.js'), Hd = read('src/view/hud.js'), R = read('src/view/sceneride.js');
    if (!/rideFrame\(sr/.test(M)) out.push(F('error', 'road scenes', 'The scene\'s frame does not draw the Company\'s coach (view/sceneride.js rideFrame).', 'src/main.js'));
    if (!/SCENE_FADE/.test(M) || !/sceneToast = \{/.test(M)) out.push(F('error', 'road scenes', 'A road scene does not fade away by itself into its closing card.', 'src/main.js'));
    if (!/sceneToastDraw/.test(Hd) || /CONTINUE', W\/2, y \+ ch - 17/.test(Hd)) out.push(F('error', 'road scenes', 'The closing card is not the small card over the map, closed by a tap or a while.', 'src/view/hud.js'));
    if (!/coachArt/.test(R)) out.push(F('error', 'road scenes', 'The coach is not drawn in 3D.', 'src/view/sceneride.js')); }
  // the words fitted to what is carried
  stubCanvas(); const P = await imp(PF), K = await imp(KW);
  { const calls = {knight: 'sword', ranger: 'bow', mage: 'staff', cleric: 'mace', bard: 'lute', rogue: 'dagger', berserker: 'axe'}, bad = [];
    for (const act of Object.keys(P.PERF)){ for (const [cls, kind] of Object.entries(calls)){ const h = {cls, gear: {weapon: {kind}}}, Q = K.kitFit(P.PERF[act], act, h);
      for (const s of [Q.now, Q.way, Q.solo && Q.solo.now, Q.alt && Q.alt.now]){ if (!s) continue; const m = s.match(WEAPON); if (m && !K.lineFits(m[0], h) && !(m[0].toLowerCase() === 'bow' && /\bbow(ed|s)?\b/.test(s) && kind === 'bow')) bad.push(`${act} (${cls}): "${s}"`); } }
      if (act === 'butts'){ const r = K.kitFit(P.PERF[act], act, {cls: 'knight', gear: {weapon: {kind: 'sword'}}}); if (r.pose === 'shoot') bad.push('butts (knight): shooting with a sword'); }
      if (act === 'drill'){ const r = K.kitFit(P.PERF[act], act, {cls: 'ranger', gear: {weapon: {kind: 'bow'}}}); if (r.pose !== 'shoot') bad.push('drill (ranger): at the dummies with a bow'); } }
    for (const [cls, kind] of Object.entries(calls)){ const h = {cls, gear: {weapon: {kind}}}, g = K.grindWords(h), m = g.match(WEAPON); if (m && !K.lineFits(m[0], h)) bad.push(`grindstone (${cls}): "${g}"`); }
    const HM = read('src/view/hallmap.js'); if (!/lineFits\(l, h\)/.test(HM)) bad.push('the training yard\'s lines are not fitted to who says them');
    if (/choosing a practice blade/.test(read('src/view/citymap.js'))) bad.push('the yard\'s rack: "choosing a practice blade"');
    if (bad.length) out.push(F('error', 'words fit the hand', `Words that name a weapon the one doing it does not carry: ${bad.slice(0, 8).join('; ')}${bad.length > 8 ? ` and ${bad.length - 8} more` : ''}.`, KW)); }
  // "on the way" only while still going there
  { const B = {x: 10, y: 10, w: 4, h: 4, cells: [[11, 11]], name: 'the Grey Heron', svc: 'inn'}, pf = {state: 'go', B, P: P.PERF.drink, way: P.PERF.drink.way, now: P.PERF.drink.now, spot: {at: [12.5, 12.5]}}, w = {x: 11, y: 11.5, path: [[12, 12]], pf};
    const map = {L: {}, P: {name: 'Greywater'}}, s = P.perfWords(map, w);
    if (/on the way/i.test(s || '')) out.push(F('error', 'on the way', `A hero inside the building already reads "${s}".`, PF));
    const w2 = {x: 30, y: 30, path: [[29, 29]], pf}, s2 = P.perfWords(map, w2); if (!/on the way/i.test(s2 || '')) out.push(F('error', 'on the way', `A hero still walking there reads "${s2}".`, PF));
    const HM = await imp('src/view/hallmap.js'), hm = {roomAt: () => 'great', g: null}, wq = {x: 5, y: 5, path: [[6, 6]], job: {act: 'use', spot: {at: [6, 6], type: 'f_table'}, pose: 'sit', words: 'At the long table.'}};
    const t = HM.HallMap.prototype.doingOf.call(hm, wq); if (/^On the way|^Off to bed/.test(t)) out.push(F('error', 'on the way', `Someone of the Quarter already in the room reads "${t}".`, 'src/view/hallmap.js')); }
  out.push(F('info', 'scenefix204', 'Road events by how the Company travels, the coach in a scene, the fade and the closing card; words that fit the hand; "on the way" only on the way: checked.', AT));
  return out;
}

/* guilds over weeks, with gold for fares: every road event fires on the leg it was staged for */
export async function sim(o){
  o = o || {}; const out = [], TR = await imp('src/sim/travel.js'), tally = {}, bad = [];
  for (const seed of (o.seeds || [11, 22]).slice(0, o.guilds || 2)){ const P = await player(seed), g = P.g; g.gold += 4000; const seen = new Set();
    for (let h = 0; h < 24*(o.days || 30); h++){ const T0 = g.realm.trip, was = T0 && T0.events ? {start: T0.start, end: T0.end, legs: T0.legs, events: T0.events.slice()} : null; P.advance(75); const now = g.realm.trip; if (!now || !now.events) continue;
      // (where it is due: the player here steps an hour at a time, so an event fires up to an hour after it is due; the
      // game steps twenty times a second. Due: the share of the travelling done at its share of the clock, the halts of the
      // scenes before it left out, as sim/company.js movedFrac reckons it)
      for (const e of now.events){ if (e.firedAt == null || seen.has(e)) continue; seen.add(e);
        // (a toll that turns the Company back starts the journey afresh as it fires, sim/trip.js tollRound: it is read
        // against the way it was met on, not the new way round it)
        const T = now.round && now.start === e.firedAt && was && was.events.includes(e) ? was : now, span = Math.max(1, T.end - T.start), H = T.events.reduce((a, x) => a + (x.halt || 0), 0);
        const prev = T.events.filter(x => x !== e && x.at < e.at).reduce((a, x) => a + (x.halt || 0), 0), due = (e.at*span - prev)/Math.max(1, span - H);
        const m = T.legs ? TR.legAt(T.legs, Math.max(0, Math.min(1, due))).mode : 'foot', k = (e.mode || 'foot') + '>' + m; tally[k] = (tally[k] || 0) + 1;
        const afloat = e.mode === 'boat' || e.mode === 'ship';      /* (the water's own events, iq-m5-256, are staged on a boat or a ship and fire there) */
        if (afloat ? m !== e.mode : m === 'boat' || m === 'ship' || (e.mode === 'coach') !== (m === 'coach') && !(e.mode === 'coach' && m === 'camp')) bad.push(`${e.id} staged ${e.mode || 'foot'}, fired ${m}`); } } }
  if (bad.length) out.push(F('error', 'road scenes', `Road events fired off the leg they were staged for: ${bad.slice(0, 6).join('; ')}${bad.length > 6 ? ` and ${bad.length - 6} more` : ''}.`, AT));
  out.push(F('info', 'road scenes', `Road events by staged and fired leg: ${Object.entries(tally).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}.`, AT));
  return out;
}

/* a hero given each business in a town: never stood at one spot in one pose much past it, never "on the way" once there */
export const STILL_MAX = 15;      // seconds past the longest business a hero may stay at one spot in one pose
export async function live(o){
  o = o || {}; const out = [], R0 = Math.random; stubCanvas(); Math.random = seeded(204);
  try {
    const GU = await imp('src/sim/guild.js'), CM = await imp('src/view/citymap.js'), P = await imp(PF), W0 = await imp('src/sim/world.js'), PL = await imp('src/sim/places.js');
    const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
    const names = Object.keys(g.heroes).slice(0, 4); g.realm.trip = {phase: 'home', place: 'town', party: names, carry: [], arrived: 0, readyAt: 1e9};
    const maxBiz = Math.max(...Object.values(P.BIZ)), maps = new Map(), held = [], ontheway = []; let tried = 0;
    for (const act of Object.keys(P.BIZ).slice(0, o.n || 99)){ const Pf = P.PERF[act]; const id = ['town', 'highmoor', 'saltmere', 'cinderhold', 'hrimgard', 'thornby'].find(pid => { const Pl = W0.PLACES.find(p => p.id === pid); return Pl && Pf.b.some(s => PL.hasBuilding(Pl, s)); }); if (!id) continue;
      g.clock = 1800*3 + (act === 'nightmarket' ? 21.5 : 11)*75; g.realm.trip.place = id; let c = maps.get(id); if (!c){ c = new CM.CityMap(id); c.sync(g, new Set()); c.ready = true; maps.set(id, c); }
      for (const k of [...c.walkers.keys()]) if (k.startsWith('h_')) c.walkers.delete(k); delete c.sync; c.sync(g, new Set());
      const hs = [...c.walkers.values()].filter(w => w.hero); if (!hs.length) continue; const w = hs[0], svc = Pf.b.find(s => (c.bySvc[s] || []).length), B = svc && c.bySvc[svc][0]; if (!B) continue; tried++;
      if (B.out && B.out[0]){ w.x = w.px = B.out[0][0]; w.y = w.py = B.out[0][1]; }
      const life = {}; for (const h of hs) life[h.name] = h === w ? {act, title: act, service: svc, npc: null, from: 1} : {act: 'stroll', title: 'walking', service: null};
      c.life = life; c.sync = () => {}; c.followId = w.id; c.cam = [w.x, w.y]; c.setWin();
      const dt = 1/15, secs = o.secs || 120; let key = '', still = 0, worst = 0;
      for (let i = 0; i < secs/dt; i++){ c.tick(g, dt); c.life = life; c.cam = [w.x, w.y]; c.setWin(); if (i % 3) continue;
        const k = w.pf && w.pf.state === 'do' && !(w.path && w.path.length) ? `${w.pf.pose}@${Math.round(w.x*2)},${Math.round(w.y*2)}` : '';
        if (k && k === key) still += 3*dt; else { key = k; still = 0; } worst = Math.max(worst, still);
        const s = w.pf ? P.perfWords(c, w) : null; if (s && /^on the way/i.test(s) && P.arrived(w, w.pf)) ontheway.push(`${act}: "${s}"`); }
      if (worst > maxBiz + STILL_MAX) held.push(`${act} ${worst.toFixed(0)} s`); }
    if (held.length) out.push(F('error', 'town life', `Heroes held at one spot in one pose long past the business (over ${maxBiz + STILL_MAX} s): ${held.join(', ')}.`, PF));
    if (ontheway.length) out.push(F('error', 'on the way', `The card said "on the way" once there: ${[...new Set(ontheway)].slice(0, 5).join('; ')}.`, PF));
    out.push(F('info', 'town life', `${tried} businesses played in towns: the business, then the rest of the stint spread over what is done there.`, PF));
  } finally { Math.random = R0; }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await data(), ...await sim({days: 20}), ...await live({secs: +(process.argv[2] || 120)})]; for (const f of r) console.log(f.sev.toUpperCase(), f.area, '-', f.text); }
