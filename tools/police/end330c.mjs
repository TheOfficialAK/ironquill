// Fight endings (iq-m5-330c; the user, 23 Nov: "when we all got wiped the boss just stood at a corner while everyone
// revived then stood around"). The policing's pass (live layer), each fight kind played to a win, a wipe and, where it has
// one, a fall back, with the stillness watchdog on:
//   scenes  a great beast's hunt (every kind on its own battlefields), a giant beyond a lair, a beast falling on a village,
//           another guild's hunt watched, a road ambush; at the end no foe that won is left alive on the field (it leaves),
//           nobody still lies where they fell, the fallen came to one by one (never all in the same tick), the watchdog's
//           ending faults (a foe idle in place after the fight, a hero left lying) and its stillness faults none
//   dungeon a contract lost under-levelled: in its last seconds a foe still standing walks back to its post, never idle
//   raids   a raid on the hall and a raid on a rival's hall: over only with every raider down, sealed in or gone
// Each kind must reach the outcome it was set up for at least once, else the check could not set up its case.
// canary   a beast stuck in a corner after the fight, and a party left lying, must be caught by the watchdog's ending watch
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'endings', AT = 'src/sim/run.js';
const CLS = ['paladin', 'ranger', 'mage', 'berserker'], NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja'];

/* play one scene to its end with the watchdog on: what the ending showed */
async function playScene(R, WDm, o){
  const run = R.newScene(o); let n = 0, ups = new Map(), wasDown = new Set();
  while (!run.result && n++ < 20000){ R.sceneStep(run);
    for (const h of run.heroes){ if (h.downed) wasDown.add(h.id); else if (wasDown.has(h.id) && !ups.has(h.id)) ups.set(h.id, run.tick); } }
  const W = WDm.watchOf(run), endF = W.faults.filter(f => f.what === 'idle at the end' || f.what === 'left lying'), still = W.faults.filter(f => f.what === 'still' && f.state && f.state.scene === 'after');
  const left = run.foes.filter(f => f.alive && !f.yielded && !f.bound && (f.great || f.boss || f.fleeing)), lying = run.heroes.filter(h => h.downed && !h.carried);
  const ticks = [...ups.values()], sameTick = ticks.length > 1 && new Set(ticks).size === 1;
  return {run, R: run.result, endF, still, left, lying, sameTick, ups: ticks.length}; }

export async function live(o){
  const out = [], err = (t, w) => out.push(F('error', AREA, 'fight endings: ' + t, w || AT));
  const R = await imp('src/sim/run.js'), WDm = await imp('src/sim/watchdog.js'), BD = await imp('src/sim/beastdata.js'), SC = await imp('src/sim/scene.js');
  const quick = o && o.quick, wasOn = WDm.WD.on; WDm.watchOn(true); let played = 0;
  const judge = (P, what) => { played++;
    for (const f of P.endF) err(`${what}: ${f.who} ${f.words} (${f.x},${f.y} at ${f.t} s).`);
    for (const f of P.still) err(`${what}: ${f.who} ${f.words} while the fallen were helped up.`);
    for (const f of P.left) err(`${what}: ${f.name} was left standing on the field at the end (at ${f.x.toFixed(1)},${f.y.toFixed(1)}), never leaving.`);
    for (const h of P.lying) err(`${what}: ${h.name} still lay where they fell when the scene ended.`);
    if (P.sameTick) err(`${what}: the ${P.ups} fallen all got up in the same moment, not one by one.`); };
  try {
    // the great beasts and the giant, each to a win, a wipe and a fall back
    const kinds = quick ? ['thornback', 'greymaw'] : Object.keys(BD.KINDS);
    const want = {won: 0, wipe: 0, fell: 0};
    for (const k of kinds){ const K = BD.KINDS[k], lv = BD.TIERS[K.tier].lv;
      for (const [shift, label] of [[22, 'won'], [-30, 'wipe'], [-9, 'fell'], [-45, 'wipe'], [-70, 'wipe']]){
        for (const sc of ['beasthunt', 'beyond_beasthunt']){ if (quick && sc !== 'beasthunt') continue;
          const party = CLS.map((c, j) => ({name: NAMES[j], cls: c, lv: Math.max(1, lv + shift), gear: {}}));
          const P = await playScene(R, WDm, {seed: 4400 + k.length*31 + shift, id: sc, map: K.fields[0], land: {terrain: 'farm', region: K.homes[0], beast: k}, level: lv, party, luck: 0, grade: BD.TIERS[K.tier].grade, noMatch: true, foes: [{kind: 'wb_' + k, n: 1, at: 'set'}], vars: {hero: party[0].name}});
          const got = P.R.bt && P.R.bt.hpF <= 0 ? 'won' : P.R.fellBack ? 'fell' : P.R.lost ? 'wipe' : 'escaped'; if (want[got] != null) want[got]++;
          judge(P, `${sc} against ${K.name} (${label}, came out ${got})`); } } }
    // a giant beyond a lair, a beast falling on a village, a road ambush: a win and a wipe
    for (const [id, lv0, foes] of [['giantboss', 62, [{kind: 'wb_rimehorn', n: 1, at: 'set'}]], ['beyond_beast', 40, [{kind: 'wb_thornback', n: 1, at: 'set'}]], ['ambush', 20, null]]){
      const S = SC.SCENES[id]; let wipes = 0;
      // (the weak case on the next seed or two when its first ends with the ranger fled and the rest still up: since the
      //  ranger's Double Shot waits its turn, 11 Dec 2026, a beast's aim can fall elsewhere and the wipe lands a seed later)
      for (const [shift, ds] of [[25, 0], [-30, 0], [-30, 1], [-30, 2]]){ if (ds && wipes) continue; const party = CLS.map((c, j) => ({name: NAMES[j], cls: c, lv: Math.max(1, lv0 + shift), gear: {}}));
        const P = await playScene(R, WDm, {seed: 5100 + id.length*17 + shift + ds, id, map: S.map, land: {terrain: 'farm', region: 'vellmarch'}, level: lv0, party, luck: shift > 0 ? 1 : -1, grade: Math.max(1, Math.round(lv0/11)), noMatch: true,
          foes: (foes || (S.foes ? S.foes({luck: shift > 0 ? 1 : -1, grade: 3}) : [])).map(f => shift < 0 && !foes ? Object.assign({}, f, {n: (f.n || 1)*3}) : f),      /* (the weak case thrice the foes: a lone ranger's last-resort retreat, iq-m5-342, no longer leaves a sure wipe) */ npcs: S.npcs ? S.npcs({luck: 1, grade: 3}) : [], vars: Object.assign({hero: party[0].name, dest: 'Greywater'}, S.vars || {})});
        if (P.R.lost) wipes++; if (P.R.lost && !P.R.fellBack) want.wipe++; judge(P, `${id} (${shift > 0 ? 'strong' : 'weak'} party, ${P.R.lost ? 'lost' : 'held'})`); }
      if (!wipes) out.push(setupFail(AREA, `the scene ${id} never ended in a wipe.`, AT)); }
    for (const [k, n] of Object.entries(want)) if (!n) out.push(setupFail(AREA, `no fight with a great foe or on the road ended as a ${k}.`, AT));
    // a dungeon contract lost: the last seconds, foes walk back to their posts
    { const GU = await imp('src/sim/guild.js'), TR = await imp('src/sim/trip.js'), RL = await imp('src/sim/realm.js'), now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
      let lost = 0;
      for (const gr of quick ? [3] : [2, 3, 5]){ const site = RL.SITES.find(s => s.grade === gr && !s.dyn), opts = TR.contractOpts(g, site);
        opts.seed = 900 + gr*13; opts.level = site.level; opts.party = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv: Math.max(1, site.level - 12)}));
        const run = R.newRun(opts); let idle = 0, ticks = 0;
        while (!run.result && run.t < 9000){ const before = run.state; const pos = run.foes.filter(f => f.alive && f.aware && f.post && Math.hypot(f.post[0] - f.x, f.post[1] - f.y) > .7).map(f => [f, f.x, f.y]); R.step(run);
          if (before === 'lost' && run.state === 'lost'){ ticks++; for (const [f, x, y] of pos) if (f.alive && Math.hypot(f.x - x, f.y - y) < 1e-4 && !(f.endPath && !f.endPath.length) && f.still !== 'waits for the way to clear') idle++; } }
        if (run.result && !run.result.won){ lost++; if (idle > ticks) err(`a grade ${gr} contract lost: a foe stood idle away from its post through the contract's last seconds (${idle} foe-ticks).`); } }
      if (!lost) out.push(setupFail(AREA, 'no dungeon contract was lost to look at its last seconds.', AT)); }
    // raids: the hall's and a rival's, over only with every raider down, sealed in or gone
    { const IT = await imp('src/sim/items.js'), RG = await imp('src/sim/rng.js'), r = RG.rng(5), kit = (c, lv) => IT.starterKit(r, c, lv);
      for (const ours of [false, true]){ const o2 = {seed: 707, level: 20, rooms: {vault: 2, barracks: 1, yard: 1}, vt: 2, ours,
        defenders: [{name: 'Brann', cls: 'knight', lv: 12, acumen: .74, traits: [], post: 'guard', gear: kit('knight', 12)}, {name: 'Wren', cls: 'ranger', lv: 12, acumen: .7, traits: [], post: 'home', room: 'yard', gear: kit('ranger', 12)}],
        raiders: [{cls: 'knight', lv: 24}, {cls: 'mage', lv: 24}, {cls: 'cleric', lv: 23}, {cls: 'ranger', lv: 24}], rival: {name: 'Test', cols: ['#a00', '#ff0']}};
        let run; try { run = R.resolveRaid(o2); } catch (e){ out.push(setupFail(AREA, `the raid would not play (${e.message}).`, AT)); continue; }
        played++; if (run.foes.some(f => f.alive)) err(`a raid${ours ? ' on a rival\'s hall' : ''} ended with a raider still standing in it.`); } }
  } finally { WDm.watchOn(wasOn); }
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `fight endings: ${played} fights played to their ends; every foe that won left the field, the fallen came to one by one and the party left together.`, AT));
  return out; }

/* the watchdog's ending watch must catch a beast left in a corner and a party left lying */
export async function canary(){
  const WDm = await imp('src/sim/watchdog.js');
  const run = {t: 0, tick: 0, heroes: [{id: 1, name: 'Brann', cls: 'paladin', alive: true, downed: true, x: 3, y: 3, hp: 0, maxHp: 10, anim: {}}], foes: [{id: 2, name: 'Greymaw', alive: true, great: true, fleeing: true, x: 50, y: 10, anim: {}, k: {speed: 1.3}}], npcs: [],
    scene: {id: 'beasthunt', phase: 'beats', beats: [['say']], bi: 0, fightEnd: 0}, d: null, bubbles: []};
  const wasOn = WDm.WD.on; WDm.watchOn(true); try { for (let i = 0; i < 1200; i++){ run.t += .05; run.tick++; WDm.watchTick(run); } } finally { WDm.watchOn(wasOn); }
  const f = WDm.watchOf(run).faults, miss = [['idle at the end', 'a beast left standing in a corner'], ['left lying', 'a hero left lying']].filter(([w]) => !f.some(x => x.what === w)).map(([, t]) => t);
  return miss.length ? [F('error', 'canary', `fight endings: the watchdog missed ${miss.join(' and ')}.`, 'src/sim/watchdog.js')] : []; }

if (import.meta.url === 'file://' + process.argv[1]){ const r = await live({quick: process.argv.includes('--quick')}); for (const f of r) console.log(f.sev, f.text || f.msg || JSON.stringify(f)); const c = await canary(); console.log('canary', c.length ? c.map(x => x.text || JSON.stringify(x)).join(' ') : 'caught'); }
