// Dungeons that fill up again and rumours that are sometimes wrong (iq-m5-198; signed off 8 Nov, 15A to 19A, all as
// recommended). The policing's pass:
//   data  the numbers as signed off (a week's quiet, one resettling in four with new tenants, a tale off one time in four
//         and one in ten from a firm source, worse and better about even); a resettling and a tale's truth the same
//         whenever worked out; tenants only of a family the setting breeds and never the site's own kind, never in a
//         short-lived dungeon; the master kept (the roster's main family changes, the site's bosses do not); a tale never
//         touches the contract's level or grade (charted facts never wrong); the words never a count; the tips and pages
//   sim   guilds played for months: no tenants hold a site before a journey, each arrival told after the departure,
//         every tale's truth what its stream says, settled only by the Company's own visit, never two open at a site
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', 'tenants and tales (iq-m5-198)', t, w || 'src/sim/refill.js'));
  const RF = await imp('src/sim/refill.js'), TL = await imp('src/sim/tales.js'), RL = await imp('src/sim/realm.js'), ST = await imp('src/sim/settings.js'), M = await imp('src/sim/monsters.js');
  const G = await imp('src/sim/guild.js'), TR = await imp('src/sim/trip.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  if (RF.REFILL.newP !== .25 || RF.REFILL.quiet + (RF.REFILL.jitter - 1)/2 < 6 || RF.REFILL.quiet + (RF.REFILL.jitter - 1)/2 > 8) err(`The resettling is not as signed off: new tenants ${RF.REFILL.newP} (about one in four), quiet ${RF.REFILL.quiet} to ${RF.REFILL.quiet + RF.REFILL.jitter - 1} days (about a week).`);
  if (TL.TALE.off !== .25 || TL.TALE.firm !== .1) err(`A tale is off ${TL.TALE.off} (about one in four) and ${TL.TALE.firm} from a firm source (about one in ten): not as signed off.`, 'src/sim/tales.js');
  // resettlings: pure, of a family the setting breeds, never its own kind, about a quarter where any can come
  let n = 0, fresh = 0;
  for (const s of RL.SITES){ if (s.dyn) continue; const C = RF.tenantChoices(s);
    for (let c = 1; c <= 60; c++){ const a = RF.resettle(77, s, c), b = RF.resettle(77, s, c); if (JSON.stringify(a) !== JSON.stringify(b)) err(`${s.id}: the same clear resettles two ways.`);
      if (!C.length) continue; n++; if (a.k === 'new'){ fresh++;
        if (!ST.famsOf(s).includes(a.fam) || a.fam === RF.ownKind(s) || M.famGrade(a.fam) > Math.max(1, s.grade)) err(`${s.id}: new tenants (${a.fam}) its setting does not breed at its grade, or of its own kind.`);
        if (!(a.days >= 1) || !(a.from || a.wild)) err(`${s.id}: new tenants with no journey or nowhere to come from.`); } } }
  const share = fresh / Math.max(1, n); if (share < .2 || share > .3) err(`New tenants in ${Math.round(share*100)}% of resettlings, not about one in four.`);
  out.push(F('info', 'tenants and tales (iq-m5-198)', `New tenants in ${Math.round(share*100)}% of ${n} resettlings worked out.`, 'src/sim/refill.js'));
  // tales: pure, the rates as signed off
  const cnt = {loose: [0, 0], firm: [0, 0], worse: 0, better: 0};
  for (let i = 1; i <= 4000; i++) for (const firm of [0, 1]){ const t = TL.taleTruth(4100, 'site' + (i % 37), i, firm); if (t !== TL.taleTruth(4100, 'site' + (i % 37), i, firm)) err('A tale\'s truth changes when worked out again.', 'src/sim/tales.js');
    const k = firm ? 'firm' : 'loose'; cnt[k][0]++; if (t !== 'told'){ cnt[k][1]++; cnt[t]++; } }
  const lo = cnt.loose[1]/cnt.loose[0], fi = cnt.firm[1]/cnt.firm[0], wb = cnt.worse/Math.max(1, cnt.worse + cnt.better);
  if (lo < .21 || lo > .29) err(`A tale is off ${Math.round(lo*100)}% of the time, not about one in four.`, 'src/sim/tales.js');
  if (fi < .07 || fi > .13) err(`A firm source's tale is off ${Math.round(fi*100)}% of the time, not about one in ten.`, 'src/sim/tales.js');
  if (wb < .42 || wb > .58) err(`Off tales are worse ${Math.round(wb*100)}% of the time, not about as often as better.`, 'src/sim/tales.js');
  out.push(F('info', 'tenants and tales (iq-m5-198)', `Tales off ${Math.round(lo*100)}% (firm ${Math.round(fi*100)}%), worse ${Math.round(wb*100)}% of those.`, 'src/sim/tales.js'));
  for (const k of ['hold', 'hoard']) for (const w of ['worse', 'better']) if (!TL.TRUTH_WORDS[k] || !TL.TRUTH_WORDS[k][w]) err(`No words for a ${k} tale ${w} than told.`, 'src/sim/tales.js');
  if (!(TL.TALE.hold.worse.hp > 1 && TL.TALE.hold.better.hp < 1 && TL.TALE.hoard.worse < 1 && TL.TALE.hoard.better > 1 && TL.TALE.hold.worse.hp <= 1.15 && TL.TALE.hoard.worse >= .75)) err('A tale\'s effects are not small and two-way.', 'src/sim/tales.js');
  // a contract with an off tale and with new tenants: its level and grade are the charted ones, its master its own
  { const g = G.newGuild(); g.realm.seed = 5200; const s = RL.SITES.find(q => !q.dyn && q.grade === 2 && RF.tenantChoices(q).length) || RL.SITES.find(q => !q.dyn && RF.tenantChoices(q).length); RL.chart(g);
    g.realm.sites[s.id] = Object.assign(g.realm.sites[s.id] || {}, {state: 'charted', clears: 1, visits: 1, last: 1, quietUntil: 0, grown: 0});
    const before = TR.contractOpts(g, s);
    g.realm.tales = {n: 1, list: [{id: 1, site: s.id, kind: 'hold', claim: TL.CLAIMS.hold[0], src: 'talk', firm: 0, day: 1, truth: 'worse'}]};
    g.realm.sites[s.id].fill = {k: 'new', day: 1, fam: RF.tenantChoices(s)[0], from: null, wild: 'the hills', at: 0, told: 1};
    const after = TR.contractOpts(g, s);
    if (after.level !== before.level || after.grade !== before.grade) err('A rumour or new tenants changed a charted level or grade.', 'src/sim/trip.js');
    if (JSON.stringify(after.bosses) !== JSON.stringify(before.bosses)) err('New tenants changed the site\'s own master.', 'src/sim/trip.js');
    if (!after.monsters.list.some(m => m.fam === RF.tenantChoices(s)[0])) err('New tenants do not walk the floors.', 'src/sim/trip.js');
    if (!after.tale || after.tale.truth !== 'worse') err('The open tale is not carried into the Company\'s contract.', 'src/sim/trip.js');
    // never a count in the words
    const words = [RF.heldLine(g, s), RF.newsLine(g, s), ...Object.values(TL.taleLines(g, g.realm.tales.list[0]))].filter(x => typeof x === 'string');
    for (const w of words) if (/\d/.test(w)) err(`A count or number in the words: "${w}".`); }
  for (const k of ['tenants', 'tale']){ const t = TP.tipOf ? TP.tipOf(k) : TP.TIPS[k]; if (!t || !t.how) err(`No tip with a HOW for "${k}".`, 'src/view/tips.js'); if (HB.pageFor && !HB.pageFor(k)) err(`The tip "${k}" has no handbook page.`, 'src/view/handbook.js'); }
  return out;
}

export async function sim({quick} = {}){
  const out = [], err = (t, w) => out.push(F('error', 'tenants travel, tales settle (iq-m5-198)', t, w || 'src/sim/refill.js'));
  const { playGuild } = await imp('tools/refill198.mjs'), TL = await imp('src/sim/tales.js');
  let tenants = 0, tales = 0, settled = 0;
  for (const seed of quick ? [4100] : [4100, 6100]){
    const visits = {};
    const {g, faults} = playGuild(seed, quick ? 60 : 120, (g, site, opts) => { (visits[site.id] = visits[site.id] || []).push({tale: opts.tale && opts.tale.id}); });
    for (const f of new Set(faults)) err(`${seed}: ${f}`);
    for (const [id, st] of Object.entries(g.realm.sites)){ const f = st.fill; if (!f || f.k !== 'new') continue; tenants++; if (!(f.at > f.day)) err(`${seed} ${id}: tenants with no days on the road.`); }
    for (const t of (g.realm.tales || {list: []}).list){ tales++;
      if (t.truth !== TL.taleTruth(g.realm.seed, t.site, t.id, t.firm)) err(`${seed}: tale ${t.id}'s truth is not its stream's.`, 'src/sim/tales.js');
      if (t.set != null && !t.gone){ settled++; if (!(visits[t.site] || []).some(v => v.tale === t.id)) err(`${seed}: tale ${t.id} settled with no Company contract that carried it.`, 'src/sim/tales.js'); } }
  }
  out.push(F('info', 'tenants travel, tales settle (iq-m5-198)', `${tenants} sites held or sought by new tenants, ${tales} tales told, ${settled} settled, in the guilds played.`, 'src/sim/refill.js'));
  return out;
}
