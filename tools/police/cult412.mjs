// The Cult and the squads, 412 (the user, 19 Dec): the Ashen Cult's meter "rises quite fast" and only the Company was felt
// to push it back; his decision: "Squads lower it very much slower as there can be many squads". The notice of the Cult
// falling on a town names the town and why, and asks "can I help?": SEND HELP when a squad (or the Company) can reach it
// in time. A weaker or urgent notice ("Grade II Brine Caves, urgent") is taken by another squad, not left for the Company:
// the Steward suggests a fitting squad, the player always chooses. The policing's pass:
//   data   the notice's and the urgent notice's blocks on the board read the sim (view/hud.js), their tips are written
//   sim    a squad's win pushes the meter back a tenth of the Company's, weighed by the fight's size, all squads together
//          no more than the day's cap, a fraction kept for the next blow; the Company's in full as before; the notice's
//          title names the town and says why; every squad that can reach the town in time is offered, the Steward's pick
//          first, nothing sent until the player picks, a squad sent rides to hold it; nobody able is said plainly; the
//          urgent notice offers the squad nearest its level first, one under its level is not offered and says why,
//          nothing goes until picked, the squad picked rides
//   canary a squad's win pushing the meter back as far as the Company's must be caught
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the Cult and the squads (412)', AT = 'src/sim/cult.js squadBlow, src/sim/cultwarn.js warnHelp, src/sim/squads.js urgentSquads';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT)), fs = await import('fs');
  const H = fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8');
  if (!/warnHelp\(/.test(H) || !/sendHelp\(/.test(H) || !/warnTitle\(/.test(H)) err('The Cult\'s notice on the board does not name the town or offer SEND HELP.', 'src/view/hud.js');
  if (!/urgentSquads\(/.test(H) || !/sendUrgent\(/.test(H)) err('The urgent notice on the board does not offer the squads.', 'src/view/hud.js');
  const T = (await imp('src/view/tips.js')).TIPS || {};
  for (const k of ['cultHelp', 'urgentSquad']) if (!T[k] || !T[k].how) err(`The tip '${k}' is missing.`, 'src/view/tips.js');
  return out; }

/* a fresh guild at day 40 with squads: [id, name, lv, n, hurt] */
async function setup(squads){
  const G = await imp('src/sim/guild.js'), SQ = await imp('src/sim/squads.js'), RE = await imp('src/sim/realm.js');
  const g = G.newGuild(); g.clock = 40*RE.DAY; g.realm.rank = 'C'; const base = g.heroes[Object.keys(g.heroes)[0]], S = SQ.fixSquads(g);
  for (const [id, name, lv, n, hurt] of squads){ const ms = Array.from({length: n}, (_, i) => { const nm = `${name.split(' ')[1]} ${String.fromCharCode(65 + i)}`;
      g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(base)), {name: nm, lv, duty: 'party'}); if (hurt) g.heroes[nm].injuredUntil = 1e12; return nm; });
    S.list.push({id, name, leader: ms[0], members: ms, trip: null, readyAt: 0, record: {won: 0, lost: 0, gold: 0, renown: 0}, purse: 0, order: 'guard'}); }
  return g; }

async function judge(cheat){
  const out = [], err = t => out.push(F('error', AREA, t, AT)), C = await imp('src/sim/cult.js'), RE = await imp('src/sim/realm.js');
  const share0 = C.CULT_SQ.share; if (cheat === 'full') C.CULT_SQ.share = 1;
  try {
    // the meter: a squad's blow a tenth of the Company's, weighed, capped a day, the fraction kept
    { const g = await setup([]), T = () => C.fixCult(g).threat; C.fixCult(g).threat = 50;
      C.shiftThreat(g, -6, 'test'); const co = 50 - T(); C.fixCult(g).threat = 50;
      C.squadBlow(g, -6, 1, 'test'); const sq = Math.round((50 - T())*100)/100; C.fixCult(g).threat = 50;
      C.squadBlow(g, -6, 2, 'test'); const sq2 = Math.round((50 - T())*100)/100;
      if (Math.abs(co - 6) > .01) err(`The Company's win took ${co} off the meter, not the 6 it gives.`);
      if (Math.abs(sq - .6) > .01) err(`A squad's win took ${sq} off the meter where the Company's took 6: a tenth (0.6) was decided.`);
      if (!(sq2 > sq)) err('A squad\'s bigger fight pushed the meter back no further than a smaller one.');
      const g2 = await setup([]); C.fixCult(g2).threat = 50; for (let i = 0; i < 20; i++) C.squadBlow(g2, -6, 1, 'test');
      const day1 = Math.round((50 - C.fixCult(g2).threat)*100)/100; if (day1 > C.CULT_SQ.cap + .1) err(`Twenty squad wins in a day took ${day1} off the meter, past the day's cap of ${C.CULT_SQ.cap}.`);
      g2.clock += RE.DAY; const t1 = C.fixCult(g2).threat; C.squadBlow(g2, -6, 1, 'test'); if (!(t1 - C.fixCult(g2).threat > 0)) err('The squads\' cap did not open again the next day.');
      const g3 = await setup([]); C.fixCult(g3).threat = 50; C.squadBlow(g3, -.5, 1, 'test'); C.squadBlow(g3, -.5, 1, 'test');
      if (Math.abs((50 - C.fixCult(g3).threat) - .1) > .001) err('Two small squad wins together moved the meter less than their tenth: a fraction was lost.');
      const g4 = await setup([]), s4 = RE.SITES.find(s => s.grade === 4); C.fixCult(g4).threat = 40; C.cultAfterContract(g4, s4, {won: true}, true);
      if (Math.abs((40 - C.fixCult(g4).threat) - .6) > .01) err(`A squad's Grade IV win took ${Math.round((40 - C.fixCult(g4).threat)*100)/100} off the meter, not a tenth of the Company's 6.`); }
    // the notice: the town named and why; SEND HELP: who can reach it in time, the Steward's pick first, nothing sent until picked
    { const CW = await imp('src/sim/cultwarn.js'), W = await imp('src/sim/world.js'), g = await setup([[1, 'The Lanterns', 30, 4], [2, 'The Saplings', 12, 4], [3, 'The Bandaged', 20, 4, true]]);
      const d = RE.dayNo(g), P = W.placeById('town'); C.fixCult(g).warn = {day: d + 1, place: 'town', said: d};
      if (!CW.warnTitle(P).includes(P.name.toUpperCase())) err('The Cult\'s notice does not name the town in its title.');
      const why = CW.warnWhy(g, C.fixCult(g).warn); if (!why.includes(P.name) || !/fall on/.test(why)) err('The Cult\'s notice does not say why the Cult is there.');
      const V = CW.warnHelp(g); const L = V && V.rows.find(z => z.id === 1), B = V && V.rows.find(z => z.id === 3);
      if (!V || !L || !L.can || !(L.hours >= 0)) err('A free squad that can reach the town is not offered on the Cult\'s notice.');
      if (!B || B.can || !B.why) err('A squad with every one of it wounded is offered on the Cult\'s notice, or gives no reason.');
      if (!V || !V.rows[0] || !V.rows[0].pick) err('The Steward\'s pick does not come first on the Cult\'s notice.');
      if (g.squads.list.some(q => q.trip)) err('A squad rode out on the Cult\'s notice before anyone picked it.');
      const no = CW.sendHelp(g, {squad: 2}), q = g.squads.list.find(z => z.id === 2);
      if (no || !q.trip || q.trip.hold !== 'town' || C.fixCult(g).warn.squad !== 2) err(`The squad picked on the Cult's notice did not ride to hold the town${no ? ` (${no})` : ''}.`);
      const g2 = await setup([[3, 'The Bandaged', 20, 4, true]]); g2.realm.trip = {phase: 'out', site: RE.SITES[0].id, party: [], start: g2.clock}; C.fixCult(g2).warn = {day: RE.dayNo(g2) + 1, place: 'town', said: RE.dayNo(g2)};
      const V2 = CW.warnHelp(g2); if (!V2 || !V2.none) err('With nobody able to reach the town, the Cult\'s notice does not say so plainly.'); }
    // the urgent notice: the squad nearest its level first, one under its level not offered, nothing sent until picked
    { const SQ = await imp('src/sim/squads.js'), TN = await imp('src/sim/town.js'), g = await setup([[1, 'The Lanterns', 40, 4], [2, 'The Saplings', 1, 4], [3, 'The Fitting', 1, 4]]);
      const site = RE.SITES.filter(s => s.grade <= 3 && !s.dyn && !RE.blocked(g, s) && RE.siteLevel(g, s) >= 5).sort((a, b) => RE.siteLevel(g, a) - RE.siteLevel(g, b))[0], L = RE.siteLevel(g, site);
      for (const n of g.squads.list[2].members) g.heroes[n].lv = L + 1; for (const n of g.squads.list[1].members) g.heroes[n].lv = Math.max(1, L - 3);
      TN.fixTown(g).urgent = {site: site.id, until: g.clock + 6*RE.DAY, why: 'test'}; g.realm.trip = null;
      const V = SQ.urgentSquads(g), lo = V && V.rows.find(z => z.id === 2);
      if (!V || !V.rows[0] || V.rows[0].id !== 3 || !V.rows[0].pick) err('The Steward\'s pick for the urgent notice is not the squad nearest its level.');
      if (!V || !V.rows.some(z => z.id === 1 && z.can)) err('A stronger squad that could take the urgent notice is not offered beside the Steward\'s pick.');
      if (!lo || lo.can || !lo.why) err('A squad under the urgent site\'s level is offered for it, or gives no reason.');
      if (g.squads.list.some(q => q.trip)) err('A squad rode out on the urgent notice before anyone picked it.');
      const no = SQ.sendUrgent(g, 1), q = g.squads.list.find(z => z.id === 1);
      if (no || !q.trip || !q.trip.urgent || q.trip.site !== site.id) err(`The squad picked for the urgent notice did not ride to it${no ? ` (${no})` : ''}.`);
      const V2 = SQ.urgentSquads(g); if (!V2 || !V2.taken || V2.rows.some(z => z.can)) err('A second squad is offered for an urgent notice a squad already has.'); }
  } finally { C.CULT_SQ.share = share0; }
  return out; }

export async function sim(){ const out = await judge(); const C = await imp('src/sim/cult.js');
  out.push(F('info', AREA, `A squad's win against the Cult: ${C.CULT_SQ.share*100}% of the Company's, weighed by the fight, at most ${C.CULT_SQ.cap} a day for all the squads.`, AT)); return out; }
export async function canary(){ return [(await judge('full')).length > 0]; }
