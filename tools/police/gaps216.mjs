// The history audit's "built but partial" pieces (iq-m5-216, signed off by the user 11 Nov, "all as per your
// recommendations"). The policing's pass:
//   data  1 the bell when raiders pass: every raiding guild's road from each home passes a place that rings; each place
//           rings once a raid, only once the raiders have reached it on their road, never before they set out, by the
//           raid's hour at the latest; the raid's hour and the plan's dice untouched by it; the same twice (no dice); never
//           for the Cult's assault (no road); the feed, the town's news, the set piece (staged) and the talk read it
//         2 Gull Rock's return crossing: every branch of the day's scene takes the smack home (['ferry', 'back']) and ends
//           with the whole Company on Saltmere's quay and the boat moored at the quay's landing, inside its time limit,
//           with four and with six
//         3 the fitters' shop: the player's pick is taken first when it still fits, only for its own town, only in person,
//           never a piece that already carries the fitting; letting the Steward choose clears it; the sheet has its row
//         4 the wake mark: a hero on the Way is marked once a village; at a village that is a station it is that station's
//           stamp; never for a hero not on the Way or in a town; the Pilgrim's Badge still wants all seven stations
//         5 the summary model reads tonics and fittings: nothing changes without them; a tonic in fog and a fitting against
//           the visit's weather each read a little better, never much
//         and every new term's tip with a HOW and a handbook page
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the history audit\'s partial pieces (iq-m5-216)';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/militiabell.js')), info = (t, w) => out.push(F('info', NAME, t, w || ''));
  const G = await imp('src/sim/guild.js'), VA = await imp('src/sim/vault.js'), Re = await imp('src/sim/realm.js'), Ri = await imp('src/sim/rivals.js'), MB = await imp('src/sim/militiabell.js');
  const TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), HP = await imp('src/sim/happen.js'), TS = await imp('src/view/townstage.js'), SH = await imp('src/view/sheets.js');
  const { HOUR, DAY } = Re;
  // ---- 1 the bell
  const ring = (home, h0) => { const g = G.newGuild(); g.realm.seed = 9216; Ri.freshRivals(g.realm); VA.fixVault(g); g.life = {news: [], happen: []};
    g.clock = 3*DAY + h0*HOUR; const q = Object.assign({}, g.realm.rivals.list[0], {home}), P = {by: q.id, name: q.name, cols: q.banner.cols, at: g.clock + DAY, seen: g.clock};
    VA.raidRoad(g, q, P); g.realm.raids.plan = P; const at0 = P.at, rings = [];
    for (let t = P.seen; t < P.at + HOUR; t += HOUR){ g.clock = Math.min(t, P.at); const A = VA.raidersAt(g), r = MB.bellHour(g, P, A, q); if (r) for (const b of r) rings.push({b, A, t}); }      // (to the hour the raid begins: raidHour rings before it starts the raid)
    return {g, P, at0, rings, q}; };
  let total = 0;
  for (const home of ['town', 's13', 's10', 's20', 's7', 's14']) for (const h0 of [2, 9, 20]){
    const {g, P, at0, rings} = ring(home, h0), where = `raiders from ${home}, scouted at ${h0}:00`, along = MB.bellPlaces(home);
    if (!along.length) err(`No town or village on the road of ${where}: no bell could ring.`);
    if (P.at !== at0) err(`The bell moved the raid's hour (${where}).`, 'src/sim/vault.js');
    const seen = new Set(); for (const {b, A, t} of rings){ if (seen.has(b.place)) err(`${b.place} rang twice for one raid (${where}).`); seen.add(b.place);
      const B = along.find(x => x.place === b.place); if (!B) err(`${b.place} rang, but the road of ${where} does not pass it.`);
      else if (A.phase === 'home' || (A.phase === 'road' && A.f + 1e-9 < B.f)) err(`${b.place} rang before the raiders reached it (${where}).`);
      if (Math.min(t, P.at) < P.road.leave || Math.min(t, P.at) > P.at) err(`${b.place} rang outside the raiders' road (${where}).`); }
    for (const B of along) if (!seen.has(B.place)) err(`${B.place} lies on the road of ${where} but never rang.`);
    if (rings.length && !g.realm.feed.some(e => e.bell)) err(`A bell rang (${where}) with no line in the feed.`);
    if (rings.length && !g.life.news.some(e => e.kind === 'bell')) err(`A bell rang (${where}) with nothing in the town's news.`);
    if (rings.length && !g.life.happen.some(e => e.ev === 'militiabell')) err(`A bell rang (${where}) with no set piece in the town.`);
    if (rings.length && !MB.bellNow(g, rings[0].b.place)) err(`The talk does not know the bell rang (${where}).`);
    const again = ring(home, h0); if (JSON.stringify(again.rings.map(x => [x.b.place, x.t])) !== JSON.stringify(rings.map(x => [x.b.place, x.t]))) err(`The bells for ${where} are not the same twice.`);
    total += rings.length; }
  { const g = G.newGuild(); g.realm.seed = 9216; const P = {cult: true, at: 99999}; if (MB.bellHour(g, P, {phase: 'road', f: .5}, null)) err('A bell rang for the Cult\'s assault, which has no road.'); }
  if (!(HP.PIECES['sig:militiabell'] && (TS.SCRIPTED.crowd || []).includes('militiabell'))) err('The bell has no set piece staged in the town.', 'src/view/townstage3.js');
  info(`The bell: ${total} rings over 18 raids from six homes.`);
  // ---- 2 Gull Rock's way home
  { const RN = await imp('src/sim/run.js'), SC = await imp('src/sim/scene.js'), S = SC.SCENES.gullrock, GM = await imp('src/sim/gullmap.js');
    for (const branch of S.branches){ if (!S.beats[branch].some(b => b[0] === 'ferry' && b[1] === 'back')) err(`Gull Rock's day (${branch}) has no crossing home.`, 'src/sim/scene.js');
      for (const n of [4, 6]){ const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Ilse', 'cleric'], ['Tam', 'rogue']].slice(0, n).map(([name, cls]) => ({name, cls, lv: 30}));
        const c = {branch, grade: 3}, run = RN.resolveScene({seed: 41 + n, id: 'gullrock', map: 'gullrock', land: S.land, level: 30, party, branch, grade: 3, foes: S.foes(c), npcs: S.npcs(c), foeK: 1.7, vars: {hero: 'Wren', dest: 'Saltmere'}});
        const B = run.scene.boat, F0 = run.d.ferry, where = `Gull Rock (${branch}, ${n})`;
        if (!run.result || run.result.time >= (S.cap || 170)) err(`${where} ran to its time limit.`, 'src/sim/run.js');
        if (!B || !B.back || B.ph !== 'moored' || Math.abs(B.x - F0.a[0]) > .3) err(`${where}: the smack is not back at Saltmere's quay.`, 'src/sim/run.js');
        const off = run.heroes.filter(h => h.x > GM.GULL_MAP.x0 + 2.2); if (off.length) err(`${where}: ${off.map(h => h.name).join(', ')} not back on the quay.`, 'src/sim/run.js'); } } }
  // ---- 3 the fitters' shop
  { const WF = await imp('src/sim/wayfare.js'), g = G.newGuild(); g.realm.seed = 9216; const names = Object.keys(g.heroes).slice(0, 4), it0 = (n, s) => g.heroes[n].gear && g.heroes[n].gear[s];
    for (const n of names) for (const s of ['chest', 'boots', 'gloves']) if (!it0(n, s)) (g.heroes[n].gear = g.heroes[n].gear || {})[s] = {name: 'Test ' + s, slot: s, rar: 'com', power: 10, uid: n + s};
    const C0 = WF.fitChoices(g, 'hrimgard', names), st = C0.steward; if (!st || !C0.rows.length) err('The fitters of Hrimgard offer no piece to a Company in plain gear.', 'src/sim/wayfare.js');
    const other = C0.rows.find(q => q.ok && !(q.n === st.n && q.s === st.s));
    if (WF.setFitFor(g, 'hrimgard', other.n, other.s, false) !== 'away' || (g.realm.wayfare && g.realm.wayfare.fitFor)) err('A piece was chosen at the fitters\' shop with the Company away.', 'src/sim/wayfare.js');
    if (WF.setFitFor(g, 'hrimgard', other.n, other.s, true) !== 'ok') err('The player\'s pick at the fitters\' shop was refused.', 'src/sim/wayfare.js');
    const p1 = WF.fitPick(g, 'hrimgard', names); if (!p1 || p1.n !== other.n || p1.s !== other.s) err('The fitters do not take the player\'s pick first.', 'src/sim/wayfare.js');
    const p2 = WF.fitPick(g, 'reedmarsh', names); if (p2 && p2.yours) err('The player\'s pick in Hrimgard was taken in Reedmarsh.', 'src/sim/wayfare.js');
    it0(other.n, other.s).fit = {k: 'frost', place: 'hrimgard', day: 1}; const C1 = WF.fitChoices(g, 'hrimgard', names);
    if (C1.yours) err('A piece that already carries the fitting is still the player\'s pick.', 'src/sim/wayfare.js');
    if (C1.rows.some(q => q.n === other.n && q.ok)) err('A hero with the fitting already is offered it again.', 'src/sim/wayfare.js');
    if (WF.setFitFor(g, 'hrimgard', other.n, other.s, true) !== 'fits') err('A fitted piece could be chosen to be fitted again.', 'src/sim/wayfare.js');
    WF.setFitFor(g, 'hrimgard', null, null, true); if (g.realm.wayfare.fitFor) err('Letting the Steward choose left the player\'s pick.', 'src/sim/wayfare.js');
    if (!SH.SHEETS.fitpick || SH.SHEETS.fitpick.from[0] !== 'building') err('The fitters\' shop sheet has no row in the table of sheets.', 'src/view/sheets.js'); }
  // ---- 4 the wake mark
  { const PG = await imp('src/sim/pilgrims.js'), g = G.newGuild(); g.realm.seed = 9216; g.realm.feed = g.realm.feed || [];
    const h = {name: 'Ilse', cls: 'cleric', traits: [], mood: 0}, lay = {name: 'Tam', cls: 'rogue', traits: [], mood: 0};
    if (PG.pilgrimStamp(g, h, 'Ilse', 'wake', 'thornby') !== 'wake' || !h.scrip.wakes || h.scrip.wakes.length !== 1 || h.scrip.stamps.length) err('A cleric at Thornby\'s wake has no wake mark, or it counted as a station.', 'src/sim/pilgrims.js');
    if (PG.pilgrimStamp(g, h, 'Ilse', 'wake', 'thornby') != null || h.scrip.wakes.length !== 1) err('A wake marked the same scrip twice at one village.', 'src/sim/pilgrims.js');
    if (PG.pilgrimStamp(g, h, 'Ilse', 'wake', 'millbrook') !== 'stamp' || !h.scrip.stamps.includes('millbrook')) err('Millbrook\'s wake (a station of the Way) did not stamp the scrip.', 'src/sim/pilgrims.js');
    if (PG.pilgrimStamp(g, lay, 'Tam', 'wake', 'thornby') != null || lay.scrip) err('A hero not on the Way had a wake mark.', 'src/sim/pilgrims.js');
    if (PG.pilgrimStamp(g, h, 'Ilse', 'wake', 'highmoor') != null) err('A wake mark was given in a city.', 'src/sim/pilgrims.js');
    for (const v of ['ashby', 'coldwater', 'fenwick']) PG.pilgrimStamp(g, h, 'Ilse', 'wake', v);
    if (h.scrip.badge) err('Wake marks earned the Pilgrim\'s Badge without the seven stations.', 'src/sim/pilgrims.js');
    if (!/Wake marks/.test(PG.scripLine(h) || '')) err('The hero\'s page does not show the wake marks.', 'src/sim/pilgrims.js'); }
  // ---- 5 the summary model
  { const AW = await imp('src/sim/away.js'), none = AW.wxAway([{gear: {}}], {k: 'frost', strength: 1}, false), clear = AW.wxAway([{gear: {}}], {k: 'clear', strength: 0}, true);
    if (none.fight || none.time !== 1 || clear.fight || clear.time !== 1) err('The summary model reads a weather nobody blunts.', 'src/sim/away.js');
    const ton = AW.wxAway([{gear: {}}, {gear: {}}], {k: 'fog', strength: 1}, true), fit = AW.wxAway([{gear: {boots: {fit: {k: 'frost'}}}}, {gear: {}}], {k: 'frost', strength: 1}, false);
    if (!(ton.fight > 0 && ton.fight < .1)) err('A fen tonic in fog does not read lightly better in the summary model.', 'src/sim/away.js');
    if (!(fit.fight > 0 && fit.fight < .05 && fit.time < 1 && fit.time > .95)) err('A fitting against the weather does not read lightly better in the summary model.', 'src/sim/away.js');
    info(`The summary model: a tonic in thick fog +${ton.fight.toFixed(3)} strength; one of two fitted against hard frost +${fit.fight.toFixed(4)}, floors x${fit.time.toFixed(4)}.`); }
  // ---- the words: tips with a HOW, pages
  for (const k of ['militiaBell', 'fitPick', 'wakeMark']){ const t = TI.tipOf(k); if (!t || !t.how) err(`The tip "${k}" has no HOW.`, 'src/view/tips.js'); if (!HB.pageFor(k)) err(`The tip "${k}" has no handbook page.`, 'src/view/handbook.js'); }
  return out;
}
