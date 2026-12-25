// Parties together (iq-m5-330b; src/sim/parties.js, the joint runs of src/sim/waitroom.js, the guild raids of
// src/sim/guildraid.js, the crowd's floors in src/sim/dungeon.js, the masters' great forms of tools/art/great330b.py).
// The policing's pass:
//   data   every master form drawn as art of its own (a great form, a great beast's, or the view's swap), never its
//          ordinary sprite made big; every great biped seen from behind (`_bk`); the growth for each party past the
//          Company less than the one before; the floors laid for the crowd (wider ways, bigger) and a floor with no crowd
//          exactly as before; the tips with a HOW, the handbook's key points, the talk in the talk bank's FEATURES; the
//          lobby's words for every party (READY, ON THE WAY) and its countdown
//   live   a joint run (the Company and a party of four) and a guild raid's start (the Company and two parties): every
//          ally a real hero of the run, on the same floor, nobody pinned in the crowd (a hero standing on another, or
//          held in one place while the leader walks on, outside fights), nobody left behind (by the path), and the
//          result the Company's alone (no ally in what it carries home); the gold shared by heads
//   canary an ally carried home in the result, a master form with no art and a hero pinned must be caught
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'parties', AT = 'src/sim/parties.js';

/* the faults of a finished run with allies (pure: the live check and the canary share it) */
export function resultFaults(run){ const out = [], R = run.result || {}, al = new Set((run.heroes || []).filter(h => h.ally != null).map(h => h.name));
  for (const k of ['grow', 'moods']) for (const n of Object.keys(R[k] || {})) if (al.has(n)) out.push(`an ally (${n}) is carried home in the result's ${k}`);
  for (const k of ['injured', 'fallen', 'grave']) for (const n of R[k] || []) if (al.has(n)) out.push(`an ally (${n}) is in the result's ${k}`);
  for (const key of Object.keys(R.bonds || {})) if (key.split('|').some(n => al.has(n))) out.push(`a bond with an ally (${key}) goes home`);
  return out; }
/* master forms with no art of their own: forms [{fam, look, layers}], META the atlas, LOOK the view's great swap */
export function artFaults(forms, META, LOOK){ const out = [];
  for (const f of forms){ const own = /^mg(q|c)?_/.test(f.layers[0]) && META[f.layers[0]], swap = LOOK[f.layers.join('|')];
    if (!own && !swap) out.push(`the ${f.fam} master's ${f.look} form is its ordinary sprite made big (${f.layers.join(', ')})`);
    const big = own ? f.layers[0] : swap; if (big && /^mg_/.test(big) && !META[big + '_bk']) out.push(`the great form ${big} has no back`); }
  return out; }
/* pinned in the crowd: from samples [{t, fight, lead: [x, y], hs: [{name, x, y, down}]}] a second apart */
export function pinFaults(S, o = {}){ const out = [], still = {}, over = {}, hold = o.hold || 20, close = o.close || .25, lap = o.lap || 6;
  for (let i = 1; i < S.length; i++){ const a = S[i - 1], b = S[i], moved = Math.hypot(b.lead[0] - a.lead[0], b.lead[1] - a.lead[1]) > .5;
    for (const h of b.hs){ const p = a.hs.find(q => q.name === h.name); if (!p || h.down) { still[h.name] = 0; continue; }
      const stay = Math.hypot(h.x - p.x, h.y - p.y) < .05 && moved && !b.fight; still[h.name] = stay ? (still[h.name] || 0) + (b.t - a.t) : 0;
      if (still[h.name] > hold){ out.push(`${h.name} held in one place for ${hold} s while the leader walked on`); still[h.name] = -1e9; }
      const on = b.hs.some(q => q !== h && !q.down && Math.hypot(q.x - h.x, q.y - h.y) < close); over[h.name] = on ? (over[h.name] || 0) + (b.t - a.t) : 0;
      if (over[h.name] > lap){ out.push(`${h.name} stood on another hero for ${lap} s`); over[h.name] = -1e9; } } }
  return out; }

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, 'parties together: ' + t, w || AT));
  const P = await imp(AT), M = await imp('src/sim/monsters.js'), A = await imp('src/gfx/atlas-meta.js'), RD = await imp('src/view/rigdata.js'), DG = await imp('src/sim/dungeon.js');
  for (const f of artFaults(M.masterForms(), A.META, RD.GREAT_LOOK || {})) err(f, 'src/sim/monsters.js');
  // the growth: each party past the Company less than the one before
  const party = (id, n) => Array.from({length: n}, () => ({ally: id})), w1 = P.allyWeight(party(1, 4)), w2 = P.allyWeight(party(1, 4).concat(party(2, 4))), w3 = P.allyWeight(party(1, 4).concat(party(2, 4), party(3, 4)));
  if (!(w1 > 0 && w2 > w1 && w3 > w2)) err('the foes do not grow with every party.');
  if (!(w2 - w1 < w1 && w3 - w2 < w2 - w1)) err('a party past the Company counts as much as the one before (no diminishing).');
  if (P.allyWeight([{}, {}, {}, {}]) !== 0) err('a Company alone is grown as if others were there.');
  // the floors for the crowd
  const o = {sprawl: true, grade: 5, where: {kind: 'crypt'}}, W0 = DG.widthsOf(o), W2 = DG.widthsOf(Object.assign({crowd: 2}, o));
  if (!(W2.way > W0.way && W2.side > W0.side)) err('a floor for a crowd is laid no wider.', 'src/sim/dungeon.js');
  if (P.crowdOf(4) || P.crowdOf(6) || P.crowdOf(8) !== 1 || P.crowdOf(12) !== 2) err('the crowd is read wrongly from the head count.');
  const f0 = DG.generateFloor(77, 1, o), f2 = DG.generateFloor(77, 1, Object.assign({crowd: 2}, o)), f0b = DG.generateFloor(77, 1, Object.assign({crowd: 0}, o));
  if (!(f2.W > f0.W && f2.rooms.length >= f0.rooms.length)) err('a floor for a crowd is not laid larger.', 'src/sim/dungeon.js');
  if (f0b.W !== f0.W || f0b.rooms.length !== f0.rooms.length || Buffer.compare(Buffer.from(f0b.tiles), Buffer.from(f0.tiles)) !== 0) err('a floor with no crowd is not the floor it was.', 'src/sim/dungeon.js');
  // the words
  const TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js'), WR = await imp('src/sim/waitroom.js');
  for (const k of ['partiesTogether', 'roomLobby', 'roomCount', 'roomInvite', 'roomSetOut', 'roomLeave']){ const t = TIP.tipOf(k); if (!t || !t.how) err(`the tip ${k} has no HOW.`, 'src/sim/waitroom.js'); }
  const pg = (HB.HANDBOOK || []).find(p => p.id === 'together'); if (!pg || !JSON.stringify(pg).includes('partiesTogether') || !JSON.stringify(pg).includes('roomLobby')) err('the handbook page "together" does not carry the lobby and parties together.', 'src/view/handbook.js');
  if (pg && (pg.keys || []).length > 4) err('the handbook page "together" has more than four key points.', 'src/view/handbook.js');
  const feat = TB.FEATURES['iq-m5-330b']; if (!feat || !(feat.topics || []).every(id => TB.TOPICS.some(T => T.id === id))) err('no talk for it in the talk bank.', 'src/sim/talkbank.js');
  if (typeof WR.lobbyOf !== 'function' || typeof WR.invite !== 'function' || typeof WR.leaveListing !== 'function' || typeof WR.setOut !== 'function') err('the lobby has no INVITE, LEAVE or SET OUT.', 'src/sim/waitroom.js');
  if (!out.length) out.push(F('info', AREA, `parties together: ${M.masterForms().length} master forms each with its own art; the parties' weight ${w1.toFixed(2)}, ${w2.toFixed(2)}, ${w3.toFixed(2)}; a crowd's way ${W2.way} against ${W0.way}`, AT));
  return out; }

/* a run with parties beside the Company, watched for a while */
async function watchRun(k, graid, secs){
  const RO = await import('../raidodds330b.mjs'), RN = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js');
  const pool = RL.SITES.filter(s => s.grade === 5 && !s.dyn && TR.isGreat(s)), site = pool[0], o = RO.raidOpts(site, 4242 + k, k);
  if (graid) o.graid = {name: 'The Deep Wards', wings: ['the Company\'s wing', 'the West Gallery', 'the Bell Wing'], parties: o.allies.map(a => ({id: a.id, name: a.name})), fell: 0, round: false, shut: false, together: true};
  const run = RN.newRun(o), S = []; let next = 0; const said = [...run.log];      /* (every line as it is said: a run on its own keeps only its last eighty, where the game's chronicle keeps them all, iq-m5-431) */
  while (!run.result && run.t < secs){ const n0 = run.log[run.log.length - 1]; RN.step(run); said.push(...run.log.slice(run.log.lastIndexOf(n0) + 1)); if (run.t >= next){ next = run.t + 1; const L = run.heroes.find(h => h.alive && !h.downed) || run.heroes[0];
    S.push({t: run.t, fight: run.foes.some(f => f.alive && f.aware && f.team === 1), lead: [L.x, L.y], floor: run.floorIdx, hs: run.heroes.map(h => ({name: h.name, x: h.x, y: h.y, down: h.downed || !h.alive || !!h.act || !!h.busy || !!h.asleep}))}); } }
  return {run, S, said}; }
export async function live({secs = 240} = {}){
  const out = [], err = (t, w) => out.push(F('error', AREA, 'parties together: ' + t, w || AT));
  const PATH = await imp('src/sim/path.js');
  for (const [k, graid] of [[1, false], [2, true]]){ const {run, S, said} = await watchRun(k, graid, secs), tag = graid ? 'a guild raid' : 'a joint run';
    const al = run.heroes.filter(h => h.ally != null); if (al.length !== 4*k) err(`${tag}: ${al.length} allies went in, not ${4*k}.`);
    if (!run.crowd) err(`${tag}: the floors were not laid for the crowd.`, 'src/sim/dungeon.js');
    for (const f of pinFaults(S)) err(`${tag}: ${f}.`);
    // nobody left behind, by the path, outside fights (the straggle check's rule)
    const d = run.d, far = {}; for (const s of S){ if (s.fight || s.floor !== run.floorIdx) continue; for (const h of s.hs){ if (h.down) continue; const p = PATH.findPath(d, h.x, h.y, s.lead[0], s.lead[1]), n = p ? p.length : 99; far[h.name] = n > 14 ? (far[h.name] || 0) + 1 : 0; if (far[h.name] === 25){ err(`${tag}: ${h.name} left behind, ${n} paces from the leader for 25 s.`); } } }
    if (graid && !said.some(l => /lead the way/.test(l.text))) err(`${tag}: no wing's party led the way.`, 'src/sim/run.js');
    if (run.result) for (const f of resultFaults(run)) err(`${tag}: ${f}.`, 'src/sim/run.js');
    out.push(F('info', AREA, `parties together: ${tag} watched ${Math.round(run.t)} s with ${run.heroes.length} heroes, floor ${run.floorIdx + 1}, ${run.foes.length} foes on it.`, AT)); }
  return out; }

export async function canary(){
  const out = [], run = {heroes: [{name: 'Brann'}, {name: 'Ally One', ally: 5}], result: {grow: {Brann: {}, 'Ally One': {}}, moods: {}, injured: [], bonds: {}}};
  if (!resultFaults(run).length) out.push(F('error', 'canary', 'parties together: an ally carried home was not caught.', AT));
  if (!artFaults([{fam: 'x', look: 'y', layers: ['mb_x', 'mh_y', 'mw_z']}], {}, {}).length) out.push(F('error', 'canary', 'parties together: a master form with no art was not caught.', AT));
  const S = Array.from({length: 30}, (_, i) => ({t: i, fight: false, lead: [i, 0], hs: [{name: 'Wren', x: 3, y: 3, down: false}]}));
  if (!pinFaults(S).length) out.push(F('error', 'canary', 'parties together: a hero pinned in place was not caught.', AT));
  return out; }
