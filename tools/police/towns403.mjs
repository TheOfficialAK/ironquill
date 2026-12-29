// Towns alive (iq-m5-403; the user, 12 Dec: "for stores they should have each their own unique look instead of reusing
// generic assets across the towns various buildings. likewise for in-town events should be worth watching or interacting
// with"). The policing's pass, data layer:
//   trades  every trade with a model of its own (view/rangeart.js TR: apothecary, herb house, bakery, trading post, tailor,
//           jeweller, arms, armoury, chandlery) at small to large footprints, its door on the front (A) or on its side
//           street (B): each solid inside its footprint, a door at the ground on the side the sim has it (the front turned
//           to its own street, never a blank wall to it), and no two trades alike (each trade's mix of materials its own,
//           and not the old generic shop's)
//   join    sim/townjoin.js: the JOIN chip's outcome decided by level, kit and calling, never dice (the user, 12 Dec: "it's
//           not about odds right it's about equipment and skills"): the same Company always gives the same result; a
//           strong knight beats the house champion, a green mage loses; once per happening (a second tap pays nothing);
//           none when the Company is elsewhere or every one of it is hurt; the record kept to the last 30; an older save
//           (no g.life.joined) works
// Run on its own: node tools/police/towns403.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const TRADES = ['apothecary', 'herbhouse', 'bakery', 'tradepost', 'tailor', 'jeweller', 'arms', 'armoury', 'chandlery'];
const SIZES = [[5, 4], [7, 6], [9, 8], [8, 11]], OVER = .9, PORCH = 1.6;
const sig = S => { const m = {}; for (const q of S) m[q.m] = (m[q.m] || 0) + 1; return Object.keys(m).sort().map(k => k + ':' + m[k]).join(','); };
export async function trades(o = {}){ await imp('src/view/citymap.js'); const BA = await imp('src/view/buildart.js'), PA = await imp('src/view/propart.js'), RA = await imp('src/view/rangeart.js'), out = [];
  const err = (t, w) => out.push(F('error', 'trades of their own', t, w || 'src/view/rangeart.js TR')); let n = 0;
  const build = (svc, w, h, side, on) => { const doors = side === 'A' ? [[Math.floor(w/2), h, 0, 1]] : [[w, Math.floor(h/2), 1, 0]];
    const B0 = {svc, x: 0, y: 0, w, h, doors}, sp = BA.makeSpec(B0, {id: 'p-town', kind: 'town', style: 'town'}), R = sp.range; if (!R) return null;
    const was = RA.TRADE.on; RA.TRADE.on = on; try { return {S: PA.RANGE_BUILD(R.kind, R.land, R.o, w, h, {doors: sp.doors, v: R.v, st: R.st, wall: R.wall, base: R.base, roof: R.roof, tier: R.tier, svc}).solids, kind: R.kind}; } finally { RA.TRADE.on = was; } };
  const sigs = {};
  for (const svc of TRADES) for (const [w, h] of SIZES) for (const side of ['A', 'B']){ const r = build(svc, w, h, side, true), at = `${svc} ${w}x${h}, door ${side === 'A' ? 'on its front' : 'on its side street'}`;
    if (!r){ err(`${at}: not built as a range at all.`); continue; } if (r.kind !== 'shop') continue; n++;
    const S = r.S; if (!S.length){ err(`${at}: no solids.`); continue; }
    for (const q of S){ const b = q.bb; if (b[0] < -OVER || b[1] < -OVER || b[3] > w + OVER || b[4] > h + OVER){ err(`${at}: a part outside its footprint [${b.slice(0, 2).map(v => v.toFixed(1))} .. ${[b[3], b[4]].map(v => v.toFixed(1))}].`); break; } if (b[2] < -.5){ err(`${at}: a part under the ground.`); break; } }
    const door = side === 'A' ? S.some(q => q.m === 'dark' && q.bb[2] <= .5 && q.bb[4] >= h - PORCH) : S.some(q => q.m === 'dark' && q.bb[2] <= .5 && q.bb[3] >= w - PORCH);      /* (a pentice or a yard may stand before it) */
    if (!door) err(`${at}: no door at the ground on the side the street is (a blank wall to its own street).`);
    if (side === 'A' && w === 7) (sigs[svc] = sig(S)); }
  const old = build('apothecary', 7, 6, 'A', false), oldSig = old && sig(old.S);
  const ks = Object.keys(sigs); for (let i = 0; i < ks.length; i++){ if (sigs[ks[i]] === oldSig) err(`The ${ks[i]} is built as the old generic shop.`);
    for (let j = i + 1; j < ks.length; j++) if (sigs[ks[i]] === sigs[ks[j]] && RA.TR_ALIAS?.[ks[j]] !== ks[i]) err(`The ${ks[i]} and the ${ks[j]} are built alike (the same parts in the same materials).`); }
  if (!out.length) out.push(F('info', 'trades of their own', `${n} shop builds (${TRADES.length} trades, ${SIZES.length} footprints, both door sides): each inside its footprint, its door to its own street, no two trades alike.`, 'src/view/rangeart.js'));
  return out; }
/* the main streets wander (the user, 11 Dec: "there should never be any environmental asset that is straight cut"):
   every lasting place lays its main streets out wandering, the great cities too (iq-m5-404), each keeps its whole width
   every row from the square to its gate, runs straight through its gate, and no town loses a service or more than a tenth
   of its homes for it (laid out once: STREET_BEND amp and flat hold the few that would, so this runs every place) */
export async function streets(ids){ const CM = await imp('src/view/citymap.js'), out = [], err = (t, w) => out.push(F('error', 'wandering streets', t, w || 'src/view/citymap.js STREET_BEND'));
  if (!ids){ const Wd = await imp('src/sim/world.js'); ids = [...new Set([...Wd.PLACES, ...Wd.HIDDEN_PLACES, ...Wd.NORTH_PLACES].filter(p => !p.dyn).map(p => p.id))]; }
  const was = CM.STREET_BEND.on; let n = 0; const bentIds = new Set();
  try { for (const id of ids){ CM.STREET_BEND.on = true; const A = CM.buildCity(id); CM.STREET_BEND.on = false; const B = CM.buildCity(id);
    const sv = L => new Set(L.bld.map(b => b.svc).filter(Boolean)), hc = L => L.bld.reduce((a, b) => a + (b.svc === 'home' ? b.w*b.h : 0), 0);
    for (const s of sv(B)) if (!sv(A).has(s)) err(`${id}: the ${s} is lost when its streets wander.`);
    if (hc(A) < hc(B)*.9) err(`${id}: ${Math.round(100 - 100*hc(A)/hc(B))}% of its homes lost when its streets wander.`);
    if (!A.bent) continue; n++; bentIds.add(id);
    const {W} = A.d, MW = (CM.STREETW[A.kind] || CM.STREETW.town)[0], gx = Math.floor(A.gate[0]), sqB = Math.ceil(A.market.y + A.market.h), gy = Math.floor(A.gate[1]);
    const runOf = (L, y) => { let best = 0, run = 0, c0 = -1, cBest = -1; for (let x = gx - MW - 6; x <= gx + MW + 6; x++){ if (L.street[y*W + x] >= 3){ if (!run) c0 = x; run++; if (run > best){ best = run; cBest = c0; } } else run = 0; } return [best, cBest]; };
    let moved = 0; for (let y = sqB + 1; y < gy; y++){ const [bb, cb] = runOf(B, y), [best, cBest] = runOf(A, y); if (bb < MW) continue;      // (rows where the straight street runs full width: a village's square may stand off its gate's line)
      if (best < MW){ err(`${id}: its south main street is ${best} cells wide at row ${y}, not its ${MW}.`); break; } if (cBest !== cb) moved++; }
    if (!moved){ n--; bentIds.delete(id); } } }      // (its south street happens to keep its line: counted as straight)
  finally { CM.STREET_BEND.on = was; }
  if (!n) err('No town laid its main streets out wandering.');
  for (const id of ['highmoor', 'saltmere', 'cinderhold']) if (ids.includes(id) && !bentIds.has(id)) err(`${id}, a great city, keeps its main streets dead straight.`);
  if (n < ids.length*.8) err(`Only ${n} of ${ids.length} places lay their main streets out wandering (straight: ${ids.filter(i => !bentIds.has(i)).join(', ')}).`);
  if (!out.length) out.push(F('info', 'wandering streets', `${n} of ${ids.length} towns with wandering main streets, their whole width every row, no service lost and their homes kept.`, 'src/view/citymap.js'));
  return out; }
/* the tourney's grandstands (iq-m5-404): four tiers of benches inside their 5 by 3 cells in every look, standing on the
   ground, the town sat along them (a dozen or more heads), and the far stand turned a quarter (3 by 5) so it shows its
   front to the eye, as view/townstage.js lists() places it */
export async function grandstand(){ const PA = await imp('src/view/propart.js'), CAT = await imp('src/world/catalogue.js'), out = [], err = t => out.push(F('error', 'grandstands', t, 'src/view/propart.js grandstand'));
  for (const v of [0, 1, 2, 3]){ const md = PA.buildModel('grandstand', v); let heads = 0;
    for (const s of md.solids){ const b = s.bb; if (b[0] < -.03 || b[1] < -.03 || b[3] > md.w + .03 || b[4] > md.h + .03) { err(`Look ${v}: a part out past its ${md.w} by ${md.h} cells.`); break; } if (b[2] < -.5){ err(`Look ${v}: a part under the ground.`); break; } if (s.m === 'skin') heads++; }
    if (heads < 12) err(`Look ${v}: only ${heads} townsfolk sat in the stand.`);
    const T = PA.buildModel('grandstand', CAT.faced(v, 1)); if (T.w !== 3 || T.h !== 5) err(`Look ${v} turned a quarter: ${T.w} by ${T.h}, not 3 by 5.`); }
  const ST = (await import('node:fs')).readFileSync(new URL('../../src/view/townstage.js', import.meta.url), 'utf8');
  if (!/placeProp\(S, A, 'grandstand', lk,/.test(ST) || !/placeProp\(S, A, 'grandstand', faced\(lk \+ 1, 1\)/.test(ST)) err('The tourney no longer sets its two grandstands facing the lists.');
  if (!out.length) out.push(F('info', 'grandstands', 'The tourney\'s grandstands: four tiers inside their cells in every look, the town sat along them, both facing the lists.', 'src/view/propart.js'));
  return out; }
/* a Company staying in a town (sim/company.js companyPlace: trip phase home) */
const hero = (name, cls, lv, k, perks) => ({name, cls, lv, perks: Array.from({length: perks}, (_, i) => 'p' + i), gear: {main: {power: k*720*Math.pow(1.025, lv - 90)}, body: {power: k*720*Math.pow(1.025, lv - 90)}}});
const guild = heroes => ({clock: 1000, life: {}, realm: {trip: {phase: 'home', place: 'saltmere', party: heroes.map(h => h.name)}, feed: []}, heroes: Object.fromEntries(heroes.map(h => [h.name, h]))});
export async function join(J){ const TJ = J || await imp('src/sim/townjoin.js'), out = [], err = t => out.push(F('error', 'joining a town\'s happening', t, 'src/sim/townjoin.js'));
  const q = ev => ({ev, at: 'town', place: 'saltmere'});
  // a strong knight in good kit beats the house champion; a green mage in poor kit does not
  const gS = guild([hero('Ada', 'knight', 30, 1.2, 6), hero('Bo', 'mage', 30, 1, 2)]), rS = TJ.joinHappen(gS, q('tourney'), 'k1');
  if (!rS || rS.who !== 'Ada') err(`The Company's best for the lists (a knight in good kit) was not the one sent: ${rS && rS.who}.`);
  else if (!rS.won) err('A level 30 knight in better kit than its level, with six skills, lost to the house champion of its own level.');
  const gW = guild([hero('Cy', 'mage', 30, .75, 0)]), rW = TJ.joinHappen(gW, q('tourney'), 'k1');
  if (!rW || rW.won) err('A mage in poor kit with no skills beat the house champion (a knight): the tourney is not decided by kit and calling.');
  if (rW && !(Array.isArray(rW.score) && rW.score[1] === 3)) err(`A lost tourney's score is ${rW && rW.score}, not the champion's 3 bouts.`);
  // the same Company, the same result, every time
  for (let i = 0; i < 6; i++){ const g = guild([hero('Ada', 'knight', 30, 1.2, 6), hero('Bo', 'mage', 30, 1, 2)]), r = TJ.joinHappen(g, q('tourney'), 'k1'); if (!r || r.won !== rS.won || String(r.score) !== String(rS.score) || r.who !== rS.who){ err('The same Company joining the same tourney gave a different result: dice decide it.'); break; } }
  // once per happening
  const reg = gS.life.places.saltmere.regard; if (TJ.canJoin(gS, q('tourney'), 'k1')) err('The JOIN chip is offered again for a happening already joined.');
  TJ.joinHappen(gS, q('tourney'), 'k1'); if (gS.life.places.saltmere.regard !== reg) err('Joining the same happening twice paid the town\'s regard twice.');
  if (!TJ.joined(gS, 'k1')) err('A joined happening is not recorded.');
  if (!/Ada/.test(TJ.line(rS)) || !gS.realm.feed.length) err('Joining left no line in the Company\'s feed naming who went.');
  // not when the Company is elsewhere, or all hurt, or a happening that cannot be joined
  const gE = guild([hero('Ada', 'knight', 30, 1, 2)]); gE.realm.trip.place = 'highmoor'; if (TJ.canJoin(gE, q('fire'), 'k2')) err('JOIN is offered in a town the Company is not staying in.');
  const gH = guild([hero('Ada', 'knight', 30, 1, 2)]); gH.heroes.Ada.injuredUntil = 5000; if (TJ.canJoin(gH, q('fire'), 'k2')) err('JOIN is offered when every one of the Company is hurt.');
  if (TJ.canJoin(guild([hero('Ada', 'knight', 30, 1, 2)]), {ev: 'wedding', at: 'town', place: 'saltmere'}, 'k3')) err('JOIN is offered for a happening with nothing to join.');
  const gA = guild([hero('Ada', 'knight', 30, 1, 2), hero('Bo', 'ranger', 30, 1, 2)]); if (TJ.canJoin(gA, q('rats'), 'k4', new Set())) err('JOIN is offered with none of the Company walking in the town.');
  const rr = TJ.joinHappen(gA, q('rats'), 'k4'); if (!rr || rr.who !== 'Bo') err('The rats were not given to the Company\'s best hunter (a ranger).');
  // kept to the last 30; an older save
  const gK = guild([hero('Ada', 'knight', 30, 1, 2)]); for (let i = 0; i < 40; i++) TJ.joinHappen(gK, q('fire'), 'f' + i);
  if (Object.keys(gK.life.joined).length > 30) err(`g.life.joined holds ${Object.keys(gK.life.joined).length} happenings, more than the last 30.`);
  const gO = guild([hero('Ada', 'knight', 30, 1, 2)]); delete gO.life; try { if (!TJ.joinHappen(gO, q('fire'), 'k5')) err('An older save (no g.life) cannot join a happening.'); } catch (e){ err(`An older save (no g.life) breaks joining: ${e.message}`); }
  if (!out.length) out.push(F('info', 'joining a town\'s happening', 'The tourney, the fire and the rats: decided by level, kit, calling and skills, the same every time, once per happening, the record kept short.', 'src/sim/townjoin.js'));
  return out; }
/* the canary: a coin flip in place of the measure must be caught */
export async function canary(){ const TJ = await imp('src/sim/townjoin.js'); let n = 0;
  const FLIP = Object.assign({}, TJ, {joinHappen: (g, q, key, av) => { const r = TJ.joinHappen(g, q, key, av); if (r && r.ev === 'tourney'){ n++; r.won = n % 2 === 0; r.score = r.won ? [3, 1] : [1, 3]; } return r; }});
  return (await join(FLIP)).some(f => f.sev === 'error'); }
if (import.meta.url === `file://${process.argv[1]}`){ const all = [...await trades(), ...await join(), ...await streets(), ...await grandstand()]; for (const f of all) console.log(f.sev, f.area, f.text); console.log('canary caught:', await canary()); }
