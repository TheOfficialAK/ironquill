// a stirring dungeon dealt with (26 Dec, the user: "i thought we would be informed if the dungeons are peaking and we should
// send a squad down to clear it to prevent?"): the warning is there and first from the hour it stirs, is never cleared by
// being looked at, and stays until a squad or the Company is on its way or he says let them come; nobody sends a squad but he;
// a squad he sends goes by the roads, can be called back until it is inside, and once it has cleared the place nothing marches;
// one beaten there leaves the warning on; every squad that cannot go says why. Its canary: a warning that being seen puts out,
// and a squad that clears the dungeon and stops nothing.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'a stirring dungeon dealt with', at = 'src/sim/stirsquad.js', imp = f => import(ROOT + '/src/' + f);
export async function sim(bent = {}){ const out = [], say = (m, f = at) => out.push(F('error', A, m, f)), copy = o => JSON.parse(JSON.stringify(o));
  await imp('sim/run.js'); await imp('sim/guild.js'); const MR = await imp('sim/monraid.js'), SS = await imp('sim/stirsquad.js'), SQ = await imp('sim/squads.js'), V = await imp('sim/vault.js'), H = await imp('sim/hall.js'), WT = await imp('view/waits.js');
  const {g, M} = await player(4100), {DAY, HOUR, SITES, dayNo} = M.Re; g.clock = 60*DAY + 9*HOUR; g.realm.rank = 'S'; for (const k of Object.keys(H.ROOMS)) g.rooms[k] = 3;
  const src = Object.values(g.heroes), cls = ['knight', 'cleric', 'rogue', 'mage']; for (let i = 0; i < 12; i++) g.heroes['Probe ' + i] = Object.assign(copy(src[i % 4]), {name: 'Probe ' + i, cls: cls[i % 4], founder: false, lv: 40, inj: null, job: 'party'});
  SQ.fixSquads(g).list = ['Iron Larks', 'No Quarter', 'Dawn Patrol'].map((name, i) => ({id: i + 1, name, members: [0, 1, 2, 3].map(j => 'Probe ' + (i*4 + j)), leader: 'Probe ' + i*4, readyAt: 0, trip: null, wins: 0, runs: 0})); g.squads.n = 4;
  const s = SITES.find(z => !z.dyn && !z.north && z.grade === 3 && z.node), R = V.fixVault(g), Mo = MR.fixMon(g); R.plan = R.live = null; R.protectUntil = 0; g.realm.sites[s.id] = {state: 'charted', cleared: dayNo(g) - 40};
  const warned = G => WT.waitsOf(G, {}).find(w => w.id === 'stir'), run = (G, n) => { for (let i = 0; i < n && MR.fixMon(G).stir; i++){ G.clock += HOUR; SQ.squadsHour(G, {}); if (!bent.idle) MR.monHour(G, Math.floor(G.clock/HOUR) % 24); } };
  if (SS.stirNow(g) || warned(g)) say('It warns of a dungeon while nothing stirs.');
  Mo.stir = {site: s.id, name: s.name, day: dayNo(g), from: g.clock, at: g.clock + 4*DAY};
  const W = warned(g); if (!W) return out.concat(F('error', A, 'A dungeon stirs and nothing waits for him.', 'src/view/waits.js')); if (WT.waitsOf(g, {})[0].id !== 'stir') say('Something else is said before a dungeon that is about to march on the hall.', 'src/view/waits.js');
  WT.markSeen([W.key, 'stir', 'stir:' + s.id, 'stir:' + Mo.stir.day]); if (bent.seen) Mo.stir.let = true; if (!warned(g)) say('The warning goes once it has been looked at: nothing was done about it.', 'src/view/waits.js');
  // left alone for a day the Steward sends nobody there on purpose
  { const G = copy(g); run(G, 24); if (G.squads.list.some(q => q.trip && q.trip.stir)) say('A squad was sent to the stirring dungeon without his word.'); if (MR.fixMon(G).stir && !SS.stirNow(G).dealt && !warned(G)) say('The warning went by itself.', 'src/view/waits.js'); }
  const rows = SS.stirSquads(g), ok = rows.filter(z => z.can); if (ok.length !== 3) say(`Of three rested squads at the hall ${ok.length} can go: ${rows.map(z => z.why).filter(Boolean).join('; ')}.`); if (rows.filter(z => z.pick).length > 1) say('The Steward picks more than one squad.');
  { const G = copy(g); MR.fixMon(G).stir.at = G.clock + HOUR; const no = SS.stirSquads(G); if (no.some(z => z.can)) say('A squad is offered that would come after the horde has marched.'); if (no.some(z => !z.why)) say('A squad that cannot go does not say why.'); if (!SS.sendStir(G, no[0].id)) say('A squad that cannot be there in time is sent all the same.'); }
  { const G = copy(g); SS.stirLet(G, true); if (warned(G)) say('He says let them come and the warning stays.'); SS.stirLet(G, false); if (!warned(G)) say('LET THEM COME cannot be taken back.'); }
  if (!ok.length) return out; const id = ok[0].id, why = SS.sendStir(g, id); if (why) return out.concat(F('error', A, `A squad that can go is refused: ${why}`, at)); if (warned(g)) say('A squad is on its way and the warning still asks for one.', 'src/view/waits.js');
  { const G = copy(g); G.clock += HOUR/2; if (SS.stirBack(G) ? !warned(G) : SS.stirNow(G).squad && !SS.stirNow(G).inside) say('A squad on the road cannot be called back, or the warning does not come back with it.'); }
  // the end of it: cleared, nothing marches; beaten, the warning is on again
  let won = 0, lost = 0; for (let k = 0; k < 12; k++){ const G = copy(g), q = G.squads.list.find(y => y.id === id); q.trip.seed = (q.trip.seed + k*7919) >>> 0; run(G, Math.ceil((q.trip.done - G.clock)/HOUR) + 1); const L = q.last; if (!L || L.site !== s.id) { say('The squad went in and nothing came of it.'); break; }
    if (L.won){ won++; if (MR.fixMon(G).stir || G.realm.raids.plan) { say('The squad cleared the dungeon and its monsters still march.'); break; } } else { lost++; if (!warned(G)) { say('The squad was beaten there and the warning did not come back.'); break; } } }
  if (!won) say('A squad well above the dungeon never clears it: the check cannot set up its case.');
  out.push(F('info', A, `${ok.length} squads could go, ${ok[0].hours} hours there and through it; both ends seen: ${won > 0}, ${lost > 0}.`, at)); return out; }
export async function canary(){ const a = await sim({seen: 1}), b = await sim({idle: 1}), t = f => f.msg || f.text || JSON.stringify(f); return a.some(f => /been looked at/.test(t(f))) && b.some(f => /still march/.test(t(f))) ? null : 'a warning put out by being seen, or a cleared dungeon that still marches, was not caught'; }
if (process.argv[1] && process.argv[1].endsWith('stir437.mjs')){ for (const f of await sim()) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); process.exit(0); }
