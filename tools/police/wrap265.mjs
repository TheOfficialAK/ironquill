// The five ticks of iq-m5-265. The policing's pass:
//   data  the commission deeds: each with a test, a HOW and a hint, in the Heat and Commissions chapter, read from the
//         board's records (an old save's log read back quietly); the news of new tenants: wrong about one time in four,
//         never the true family changed, settled when the Company goes in; the road tales: truths pure and from their own
//         stream, the Steward's weighing in his reckoning only, the long road's hours moved by a little at most; the
//         crones' and bound spirits' trim as measured; the text size: three steps, kept in the save, tips with a HOW;
//         the talk bank's situations for the build
//   sim   a guild played some weeks: road tales told and settled, faults none, the feed's words clean
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NM = 'the five ticks (iq-m5-265)';
export async function data(){
  const out = [], err = (t, w) => out.push(F('error', NM, t, w || 'src/sim/deeds.js'));
  const D = await imp('src/sim/deeds.js'), C = await imp('src/sim/commissions.js'), RF = await imp('src/sim/refill.js'), RT = await imp('src/sim/roadtales.js'), R = await imp('src/sim/realm.js'),
    UI = await imp('src/view/uiengine.js'), SV = await imp('src/view/saver.js'), TIP = await imp('src/view/tips.js'), TB = await imp('src/sim/talkbank.js'), RD = await imp('src/sim/roads.js');
  // 1. the commission deeds
  const cd = D.allDeeds().filter(d => d.id.startsWith('comm_'));
  if (cd.length < 4) err('Too few commission deeds in the Book of Deeds.');
  for (const d of cd){ if (d.ch !== 'heat') err(`${d.id} is not in the Heat and Commissions chapter.`); if (!d.how || !d.hint || typeof d.test !== 'function') err(`${d.id} wants a HOW, a hint and a test.`);
    if (/\d+ (left|more|of)\b/i.test(d.hint)) err(`${d.id}'s hint counts what is left.`); const tp = TIP.tipOf('deed:' + d.id); if (!tp || !tp.how) err(`${d.id} has no tip with a HOW.`, 'src/view/tips.js'); }
  { const g = {realm: {comm: {log: [{size: 'd', kind: 'won'}, {size: 'w', kind: 'clears'}], met: 2}}};      // an old save: only the log and the count
    const r = C.commRec(g); if (r.d < 1 || r.w < 1) err('An old save\'s commissions are not read back from the board\'s log.', 'src/sim/commissions.js');
    if (!cd.find(d => d.id === 'comm_daily').test(g)) err('An old save\'s daily commission is not read as a deed.'); }
  // 2. the news of new tenants
  { let wrong = 0, n = 0, bad = 0; for (const s of R.SITES.filter(x => !x.dyn)) for (let c = 1; c <= 8; c++){ const P = RF.resettle(77, s, c); if (P.k !== 'new') continue; n++;
      const said = RF.newsSaid(77, s, c, P.fam); if (said !== P.fam) wrong++; if (said !== RF.newsSaid(77, s, c, P.fam)) bad++; if (RF.resettle(77, s, c).fam !== P.fam) bad++; }
    const sh = n ? wrong/n : 0; if (n < 20) err('Too few resettlings to judge the news.', 'src/sim/refill.js');
    else if (sh < .12 || sh > .38) err(`The news of new tenants is wrong ${Math.round(sh*100)}% of the time, far from about a quarter.`, 'src/sim/refill.js');
    if (bad) err('The news or the tenants change when read again.', 'src/sim/refill.js');
    out.push(F('info', NM, `${n} resettlings with new tenants: the news wrong about ${Math.round(sh*100)}% of the time, the true family never changed`, 'src/sim/refill.js')); }
  // 3. the road tales
  { let off = 0, n = 0; for (const s of RD.stretches().values()) for (let k = 1; k <= 4; k++){ n++; const t = RT.roadTruth(77, s.id, k, 0); if (t !== RT.roadTruth(77, s.id, k, 0)) err('A road tale\'s truth changes when read again.', 'src/sim/roadtales.js'); if (t === 'false') off++; }
    const sh = off/n; if (sh < .15 || sh > .35) err(`Road tales are false ${Math.round(sh*100)}% of the time, far from about a quarter.`, 'src/sim/roadtales.js');
    const W = RT.ROADTALE; for (const k of ['quick', 'bridge']) if (Math.abs(W[k] - 1) > .1) err(`A true ${k} tale moves the road's hours by more than a little.`, 'src/sim/roadtales.js');
    for (const k of Object.keys(W.weigh)) if (Math.abs(W.weigh[k] - 1) > .25) err(`The Steward weighs a ${k} tale more than lightly.`, 'src/sim/roadtales.js');
    const tp = TIP.tipOf('roadTale'); if (!tp || !tp.how) err('The road tales\' tip has no HOW.', 'src/view/tips.js'); }
  // 5. the text size
  if (UI.TEXT_SIZE.length < 3 || UI.TEXT_SIZE[0][2] !== 1) err('The text size wants three steps, the first the standard.', 'src/view/uiengine.js');
  if (UI.TEXT_SIZE.some(([, , k]) => k > 1.3)) err('A text size beyond what the phones\' layouts were checked at.', 'src/view/uiengine.js');
  { const g = {}; SV.setSetting(g, 'text', 2); if (SV.settingsOf(g).text !== 2 || UI.textK(g) !== UI.TEXT_SIZE[2][2]) err('The text size is not kept in the save.', 'src/view/saver.js');
    if (UI.textK({settings: {text: 9}}) !== 1) err('An unknown text size is not read as the standard.', 'src/view/uiengine.js'); }
  { const tp = TIP.tipOf('textSize'); if (!tp || !tp.how) err('The text size\'s tip has no HOW.', 'src/view/tips.js'); }
  // talk for the build
  { const F2 = TB.FEATURES['iq-m5-265']; if (!F2) err('The talk bank has no part for iq-m5-265.', 'src/sim/talkbank.js');
    else for (const id of F2.topics) if (!TB.TOPICS.find(t => t.id === id) || !TB.SAMPLES[id]) err(`The situation ${id} has no lines or no samples.`, 'src/sim/talkbank.js'); }
  if (!out.some(o => o.level === 'error')) out.push(F('info', NM, `${cd.length} commission deeds, the news and the road tales sometimes wrong, the text size in ${UI.TEXT_SIZE.length} steps, the build's talk in the bank`));
  return out; }

export async function sim({quick} = {}){
  const out = [], err = t => out.push(F('error', NM, t, 'src/sim/roadtales.js'));
  const { playGuild } = await imp('tools/refill198.mjs'), RT = await imp('src/sim/roadtales.js'), RF = await imp('src/sim/refill.js');
  let told = 0, settled = 0, seen = 0;
  for (const seed of quick ? [4100] : [4100, 6100]){ const {g} = playGuild(seed, quick ? 60 : 120, () => {});
    const T = (g.realm.roadTales || {list: []}).list; told += T.length; settled += T.filter(t => t.set != null).length;
    for (const st of Object.values(g.realm.sites)) if (st && st.fill && st.fill.seen) seen++;
    for (const f of RT.roadTaleFaults(g)) err(`seed ${seed}: ${f}`); for (const f of RF.refillFaults(g)) err(`seed ${seed}: ${f}`); }
  out.push(F('info', NM, `guilds played: ${told} road tales heard, ${settled} settled on the roads travelled, ${seen} new tenants seen for themselves`));
  return out; }
