// Guilds together (iq-m5-291, M6.3; docs/designs/m6-design.html Part 3, 13A and 14A, and 8c, signed off 13 Nov). The policing's pass:
//   data   the ranks (pacts D, joint runs and teamwork C, the coalition A), two pacts at most; every tip with a HOW and its
//          handbook page; the talk bank's situations for the build and their samples; the wall's posts; the caravan's
//          scene and event (never on the road's dice); the sheets in the table of sheets, ALLIES on the Guild screen;
//          the new files in the offline shell
//   sim    each flow forced on a played guild and followed to its end (a pact sworn, a town held together, a caravan
//          escorted together, an ally at the hall's defence, a joint run shared, a rival's hunt joined with the Company,
//          heroes sent to one and home again, a coalition riding); then guilds played for weeks with every offer sworn
//          and every call answered, and with every call declined: never more than two pacts, an ally never raiding the
//          hall, nobody lost, no continuity break, renown no faster than the guild's own road allows
//   determinism  the same joint run and the same held town settle the same twice
//   canary  a guild with three pacts, a pact with the Cult and an ally raiding the hall must all be caught
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'guilds together (iq-m5-291)', AT = 'src/sim/together.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const TG = await imp(AT), WR = await imp('src/sim/waitroom.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js'), SH = await imp('src/view/sheets.js'), SC = await imp('src/sim/scene.js'), EV = await imp('src/sim/events.js'), WL = fs.readFileSync(new URL('../../src/sim/wall.js', import.meta.url), 'utf8');
  if (TG.TOG.rank.pact !== 'D' || TG.TOG.rank.joint !== 'C' || TG.TOG.rank.team !== 'C' || TG.TOG.rank.coal !== 'A') err('The ranks are not as signed off (pacts D, joint runs and teamwork C, the coalition A).');
  if (TG.TOG.max !== 2) err('The guild may hold other than two pacts (13A: two at most).');
  if (TG.TOG.coal.most !== 16 || TG.TOG.coal.wins !== 2) err('The coalition is not up to sixteen riders, broken by two wins.');
  for (const [k, v] of Object.entries(Object.assign({}, TG.TOGETHER_TIPS, WR.ROOM_TIPS))){ const t = TIP.tipOf(k);
    if (!t || !t.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (!v.forWhat) err(`The tip ${k} does not say what it is for.`);
    if (HB.pageFor(k) !== 'together') err(`The tip ${k} does not lead to the handbook page "Guilds together".`, 'src/view/handbook.js'); }
  const P = HB.HANDBOOK.find(p => p.id === 'together'); if (!P) err('No handbook page for guilds together.', 'src/view/handbook.js');
  else for (const k of ['what', 'you', 'guild', 'finish', 'where']) if (!P[k]) err(`The handbook page lacks its ${k}.`, 'src/view/handbook.js');
  const FE = TB.FEATURES['iq-m5-291']; if (!FE) err('The talk bank has no situations for this build (FEATURES iq-m5-291).', 'src/sim/talkbank.js');
  else { for (const t of FE.topics) if (!TB.TOPICS.some(x => x.id === t)) err(`The talk bank's situation ${t} is missing.`, 'src/sim/talkbank.js');
    for (const k of FE.wall || []) if (!new RegExp(`\\b${k}: \\[`).test(WL)) err(`The wall has no posts for ${k}.`, 'src/sim/wall.js'); }
  for (const k of ['allies', 'waitroom']) if (!SH.SHEETS[k]) err(`The sheet ${k} has no row in the table of sheets.`, 'src/view/sheets.js');
  if (!SH.GUILD_TILES.some(t => t[0] === 'allies')) err('ALLIES is not a tile on the Guild screen.', 'src/view/sheets.js');
  if (!SC.sceneSpec('jointcaravan')) err('The caravan escorted together has no scene.', 'src/sim/scene.js');
  const E = EV.eventById('jointcaravan'); if (!E) err('The caravan escorted together has no road event.', 'src/sim/events.js'); else if (!E.need || E.need({})) err('The caravan escorted together could be chosen by the road\'s dice.', 'src/sim/events.js');
  const SW = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8'); for (const f of ['src/sim/together.js', 'src/sim/waitroom.js', 'src/view/togethersheet.js']) if (!SW.includes(`'${f}'`)) err(`${f} is not in the offline shell.`, 'sw.js');
  return out; }

export async function sim(o){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT)), S = await import('../together291s.mjs'), Pl = await import('../together291.mjs');
  for (const w of ['pact', 'hold', 'caravan', 'defend', 'joint', 'hunt', 'send', 'coalition']){ let R = S.scenario(w, {days: w === 'hunt' || w === 'send' ? 55 : 24});
    /* a realm where the Company was never at rest, near enough, while a rival's hunt stood posted has not tried the flow at all:
       the same is asked of the next realm, three more at most; none of them giving the chance is still a fault (iq-m5-456) */
    for (const seed of [4200, 4300, 4400]){ if (R.ok || !R.unset || (w !== 'hunt' && w !== 'send')) break; if (R.breaks || R.faults.length) break; R = S.scenario(w, {days: 55, seed}); }
    if (!R.ok) err(`The ${w} flow did not work: ${R.why}.`); if (R.breaks) err(`The ${w} flow broke continuity ${R.breaks} times.`, 'src/sim/continuity.js'); for (const f of R.faults.slice(0, 3)) err(`The ${w} flow: ${f}`); }
  const days = o && o.quick ? 40 : 70;
  for (const answer of ['yes', 'no']) for (let k = 0; k < (o && o.quick ? 1 : 2); k++){ const R = Pl.playTogether(k, days, {rank: 'C', level: 34, answer}), T = R.T;
    if (R.breaks.length) err(`A guild answering ${answer} broke continuity ${R.breaks.length} times (${JSON.stringify(R.breaks[0]).slice(0, 140)}).`, 'src/sim/continuity.js');
    for (const f of R.seen.faults.slice(0, 3)) err(`A guild answering ${answer}: ${f}`);
    if (T.pacts.length > 2) err(`A guild holds ${T.pacts.length} pacts.`);
    if (Object.keys(R.g.heroes).length < R.heroes0) err(`A guild answering ${answer} lost heroes (${R.heroes0} to ${Object.keys(R.g.heroes).length}).`);
    if (answer === 'yes' && !R.seen.sworn) err('In weeks with friendly guilds about, no pact was ever offered and sworn.'); }
  return out; }

export async function determinism(){
  const out = [], err = t => out.push(F('error', AREA, t, AT)), S = await import('../together291s.mjs');
  for (const w of ['joint', 'hold']){ const a = S.scenario(w, {days: 12}), b = S.scenario(w, {days: 12});
    if (JSON.stringify(a.lines) !== JSON.stringify(b.lines)) err(`The ${w} flow settles differently twice (${a.lines.length} lines against ${b.lines.length}).`); }
  return out; }

export async function canary(){
  const TG = await imp(AT);
  const L = [{id: 1, name: 'A', alive: true, heroes: [{}, {}, {}]}, {id: 2, name: 'B', alive: true, heroes: [{}, {}, {}]}, {id: 3, name: 'C', alive: true, heroes: [{}, {}, {}]}, {id: 4, name: 'The Ashen Cult', alive: true, cult: true, heroes: []}];
  const g = {clock: 0, heroes: {}, realm: {rank: 'C', feed: [], rivals: {list: L}, raids: {plan: {by: 2}}, together: {pacts: [1, 2, 3, 4].map(id => ({id, name: 'x', warm: 60, since: 1, last: 1, shared: 0}))}}};
  const f = TG.togetherFaults(g), want = [/more than 2/, /Ashen Cult/, /ally is raiding/].filter(re => !f.some(t => re.test(t)));
  return want.length ? [F('error', 'canary', `guilds together: the check missed ${want.map(String).join(', ')}.`, AT)] : []; }
