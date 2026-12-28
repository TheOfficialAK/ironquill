// other guilds by their strength (the endgame plan; sim/huntfight.js, sim/climb.js climbReach): no roll settles another
// guild's hunt or climb, or our squads' sent alone; the same rules both sides.
//   hunts   the same hunt ends the same however often it is fought, and however it was fought ahead a few ms at a time;
//           its options are left as they were; over a few seeds better levels and better gear leave less of the beast
//   climbs  the same party reaches the same floor; higher levels or better gear never reach a lower one, nor does a party
//           with someone in front and someone who heals fall short of one without
//   words   who is stronger is said without a number
// Its canary (canary()): a hunt and a climb settled by a roll must be caught.
import { F, ROOT } from './lib.mjs';
const A = 'other guilds by their strength', imp = p => import(ROOT + '/src/' + p);
const CLS = ['knight', 'cleric', 'ranger', 'mage'];
export async function play(roll = false){ const out = [], bad = (m, at) => out.push(F('error', A, m, at)), N = {};
  const C = await imp('sim/climb.js'), HF = await imp('sim/huntfight.js'), T = await imp('sim/together.js'), TP = await imp('sim/tourneyprep.js'), H = await imp('sim/hunts.js'), { newGuild } = await imp('sim/guild.js'), { TIERS, KINDS } = await imp('sim/beastdata.js'), { HOUR, DAY } = await imp('sim/realm.js');
  const g = newGuild(4100), at = 60*DAY + 14*HOUR, b = {id: 'w1', kind: 'thornback', tier: KINDS.thornback.tier, near: 'greywater', region: 'heart', learned: 0, remember: 0, answer: null}, L0 = TIERS[b.tier].lv;
  const party = (d, rank, cls = CLS) => cls.map((c, i) => { const h = {name: 'Hunter ' + i, cls: c, lv: d}; h.gear = rank ? T.allyKit({id: 'q1', rank}, h, i) : {}; return h; });
  // the hunts
  const scene = (d, rank, s) => HF.huntScene(g, b, {seed: 900 + s, party: party(d, rank), at}), left = res => roll ? Math.random() : res.bt ? Math.max(0, res.bt.hpF) : 1;
  const sum = (d, rank) => [1, 2, 3].reduce((a, s) => a + left(HF.fightHunt(scene(d, rank, s))), 0);
  { const o = scene(L0, 'C', 1), k = TP.keyOf(o), x = left(HF.fightHunt(o)); if (TP.keyOf(o) !== k) bad('a hunt fought changes its own options.', 'src/sim/huntfight.js');
    HF.soon(() => [{at: at + 1, o: scene(L0, 'C', 1)}]); g.clock = at - HOUR; let n = 0; while (n++ < 4000 && !HF.aheadState().kept) HF.huntAhead(g, .016); HF.soon.list.pop();
    if (!HF.aheadState().kept) bad('a hunt due within the hour is not fought ahead.', 'src/sim/huntfight.js'); const y = left(HF.fightHunt(scene(L0, 'C', 1))); if (x !== y) bad('the same hunt does not end the same, fought ahead or at its hour.', 'src/sim/huntfight.js'); N.steps = n;
    N.low = sum(L0 - 14, 'C'); N.level = sum(L0, 'C'); N.high = sum(L0 + 14, 'C'); N.bare = sum(L0, null);
    if (!roll && !(N.high <= N.level && N.level <= N.low && N.high < N.low)) bad(`higher levels do not tell against a beast (left of it: ${N.low.toFixed(2)}, ${N.level.toFixed(2)}, ${N.high.toFixed(2)}).`, 'src/sim/huntfight.js');
    if (!roll && !(N.level < N.bare)) bad('better gear does not tell against a beast.', 'src/sim/huntfight.js'); }
  // the climbs
  const reach = (hs, from = 1) => roll ? from + Math.random()*9 : C.climbReach(g, 'spire', from, hs).top; let runs = 0;
  for (const from of [1, 21]) for (const lv of [90, 100, 110, 125]){ runs++; const a = reach(party(lv, 'A'), from), up = reach(party(lv + 5, 'A'), from), bare = reach(party(lv, null), from), odd = reach(party(lv, 'A', ['ranger', 'mage', 'rogue', 'ranger']), from);
    if (a !== reach(party(lv, 'A'), from)) bad(`the same climb from floor ${from} at level ${lv} does not reach the same floor.`, 'src/sim/climb.js');
    if (up < a || bare > a || odd > a) bad(`from floor ${from} at level ${lv} a stronger party reaches a lower floor.`, 'src/sim/climb.js'); }
  if (H.ODDS_WORDS.some(([, w]) => /\d|odds|chance/.test(w))) bad('who is stronger is said with a number or as a chance.', 'src/sim/hunts.js');
  if (!out.length) out.push(F('info', A, `hunts fought alike ahead and at their hour, levels and gear telling; ${runs} climbs the same twice, none better for being weaker`));
  return {out, N}; }
export const live = async () => (await play()).out;
export const canary = async () => (await play(true)).out;
if (process.argv[1] && process.argv[1].endsWith('strength454.mjs')) for (const b of [false, true]){ const r = await play(b); console.log(b ? 'canary' : 'check', JSON.stringify(r.N), r.out.map(o => o.text || o.msg || JSON.stringify(o)).join(' | ').slice(0, 900)); }
