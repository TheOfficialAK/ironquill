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
  // 5. the text size (iq-m5-268: SMALL, STANDARD, LARGE; iq-m5-265's LARGER read as LARGE)
  { const ks = UI.TEXT_SIZE.map(t => t[2]), vs = UI.TEXT_SIZE.map(t => t[0]);
    if (UI.TEXT_SIZE.length !== 3 || !ks.includes(1) || ks.some((k, i) => i && k <= ks[i - 1])) err('The text size wants three steps, smallest first, the standard among them.', 'src/view/uiengine.js');
    if (ks.some(k => k > 1.2 || k < .8)) err('A text size beyond what the phones\' layouts were checked at.', 'src/view/uiengine.js');
    for (const v of vs){ const g = {}; SV.setSetting(g, 'text', v); if (SV.settingsOf(g).text !== v || UI.textStep(g) !== v) err(`The text size ${v} is not kept in the save.`, 'src/view/saver.js'); }
    if (UI.textK({settings: {text: 9}}) !== 1) err('An unknown text size is not read as the standard.', 'src/view/uiengine.js');
    if (UI.textK({settings: {text: 2}}) !== UI.TEXT_SIZE.find(t => t[1] === 'LARGE')[2] || SV.settingsOf({settings: {text: 2}}).text !== 1) err('A save with LARGER chosen is not read as LARGE.', 'src/view/uiengine.js');
    // the phones the game is for: never narrower than TEXT_FLOOR, never a unit under TEXT_MIN CSS px, never smaller than SMALL nor larger than LARGE
    for (const [nm, cw, dpr] of [['iPhone 16 Pro', 402, 3], ['iPhone 16 Pro Max', 440, 3], ['iPhone 17 Pro', 402, 3], ['iPhone 17 Pro Max', 440, 3]]){ const W = cw*dpr, base = Math.max(2, Math.round(W/293))*.8;
      for (const [v, name, k] of UI.TEXT_SIZE){ const us = UI.uiScaleFor(base, W, {settings: {text: v}}, dpr), css = us/dpr;
        if (css < UI.TEXT_MIN - 1e-9) err(`${nm} at ${name}: a UI unit is ${css.toFixed(2)} CSS px, under the readable floor.`, 'src/view/uiengine.js');
        if (W/us < UI.TEXT_FLOOR - 1e-6 && k > 1) err(`${nm} at ${name}: the UI is narrower than it was laid out for.`, 'src/view/uiengine.js');
        if (k >= 1 ? (us < base - 1e-9 || us > base*k + 1e-9) : (us < base*k - 1e-9 || us > base + 1e-9)) err(`${nm} at ${name}: the scale goes past its step.`, 'src/view/uiengine.js'); } } }
  { const tp = TIP.tipOf('textSize'); if (!tp || !tp.how || /LARGER/.test(tp.how)) err('The text size\'s tip has no HOW, or names a size gone.', 'src/view/tips.js'); }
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
