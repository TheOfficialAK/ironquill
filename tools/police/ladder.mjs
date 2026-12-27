// The unlock ladder (iq-m5-077), the policing's pass:
//   data   every grade from II to VIII adds something new over the one before (an aura, a condition, a happening, a
//          twist, mythic monsters or masters, under-vaults); every aura, condition, happening and twist has plain words,
//          a tip with a HOW, and is played by sim/delve.js; the mythic masters each have their hand-drawn art; the
//          what's-new note never names a hidden thing or counts rooms or floors
//   sim    the variety span: a guild meeting contract after contract at each grade never meets the same condition
//          inside LAD.span.mod contracts, the same happening inside LAD.span.event, and its elites' auras change
//          from one contract to the next where the grade has more than two; and each grade's contracts, planned many
//          times, actually hold their new things now and then (nothing on the ladder that never comes)
//   live   contracts played at Grades III, V and VII with the ladder all finish, and what they met is reported
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AMERICAN = /\b(armor|honor|colors?|favor|gray|neighbor|theater|defense|traveler|center)\b/;
export async function data(){
  const out = [], L = await imp('src/sim/ladder.js'), at = 'src/sim/ladder.js', D = await imp('src/sim/delve.js'), MA = await imp('src/view/mythicart.js'), TP = await imp('src/view/tips.js');
  const fs = await import('fs'), delveSrc = fs.readFileSync(new URL('../../src/sim/delve.js', import.meta.url), 'utf8');
  const words = (k, s) => { const v = String(s || '');
    if (!v) out.push(F('error', 'ladder', `${k} has no words.`, at));
    if (/\bnatural (20|1)\b|\bDC ?\d|\bd20\b|saving throw|perception check/i.test(v)) out.push(F('error', 'ladder', `${k} uses dice jargon: "${v.slice(0, 80)}"`, at));
    if (AMERICAN.test(v)) out.push(F('warn', 'ladder', `${k} uses American spelling: "${v.slice(0, 80)}"`, at));
    if (/[^\x20-\x7e]/.test(v)) out.push(F('error', 'ladder', `${k} has a letter the font may lack: "${v.slice(0, 60)}"`, at));
    if (/\b\d+\s*(of|\/)\s*\d+\s*(rooms?|floors?)\b|\brooms? (left|to go)|\bfloors? (left|to go)/i.test(v)) out.push(F('error', 'ladder', `${k} counts rooms or floors: "${v.slice(0, 80)}"`, at)); };
  // every grade adds something over the one before
  const seen = new Set();
  for (let gr = 2; gr <= 8; gr++){ const items = L.ladderAt(gr), fresh = items.filter(q => !seen.has(q.k)); items.forEach(q => seen.add(q.k));
    if (!fresh.length) out.push(F('error', 'ladder', `Grade ${L.ROMAN[gr]} adds nothing new over Grade ${L.ROMAN[gr - 1]}: the climb turns grindy there.`, at, 'Give the grade an aura, a condition, a happening or a twist of its own.'));
    for (const q of items){ words(`Grade ${L.ROMAN[gr]}'s "${q.name}"`, q.what); words(`Grade ${L.ROMAN[gr]}'s name`, q.name); } }
  const tables = [['aura', L.AURAS, 'fx'], ['mod', L.MODS, null], ['event', L.EVENTS, null], ['twist', L.TWISTS, null]];
  for (const [p, T] of tables) for (const [k, v] of Object.entries(T)){
    words(`The ${p} "${k}"`, v.what); if (v.see) words(`The ${p} "${k}"'s line`, v.see);
    if (!(v.grade >= 2 && v.grade <= 8)) out.push(F('error', 'ladder', `The ${p} "${k}" opens at no grade.`, at));
    const tip = TP.tipOf(p + ':' + k); if (!tip || !tip.how) out.push(F('error', 'ladder', `The ${p} "${k}" has no tip with a HOW.`, 'src/sim/ladder.js ladderTips'));
    if (p === 'aura' && !new RegExp(`fx === '${v.fx}'|aura === '${k}'`).test(delveSrc)) out.push(F('error', 'ladder', `The aura "${k}" does "${v.fx}", which sim/delve.js never plays.`, 'src/sim/delve.js'));
    if (p === 'event' && !new RegExp(`'${k}'`).test(delveSrc)) out.push(F('error', 'ladder', `The happening "${k}" is never staged in sim/delve.js.`, 'src/sim/delve.js'));
    if (p === 'twist' && !new RegExp(`'${k}'`).test(delveSrc)) out.push(F('error', 'ladder', `The twist "${k}" is never played in sim/delve.js.`, 'src/sim/delve.js'));
    if (p === 'mod' && !(v.gold > 1)) out.push(F('warn', 'ladder', `The condition "${k}" costs and pays nothing back: hard but fair wants a reward.`, at)); }
  for (const [k, S] of Object.entries(L.SIGNATURES)){ if (!MA.MYTHIC_ART.includes(k)) out.push(F('error', 'ladder', `The mythic master "${k}" has no hand-drawn art.`, 'src/view/mythicart.js'));
    if (!L.AURAS[S.aura]) out.push(F('error', 'ladder', `The mythic master "${k}" carries an aura that does not exist.`, at)); words(`The mythic master "${k}"`, S.what); }
  if (!TP.tipOf('ladder')) out.push(F('error', 'ladder', 'The ladder has no tip.', at));
  // the note never names an under-vault as found, never counts
  for (let gr = 2; gr <= 8; gr++) for (const q of L.ladderAt(gr)) if (/\b(lies|is|waits) (at|in|under) the\b/i.test(q.what)) out.push(F('warn', 'ladder', `Grade ${L.ROMAN[gr]}'s note may give away where a hidden thing is: "${q.what.slice(0, 80)}"`, at));
  if (typeof D.ladderTick !== 'function') out.push(F('error', 'ladder', 'sim/delve.js has no ladderTick.', 'src/sim/delve.js'));
  return out;
}
export async function sim(){
  const out = [], L = await imp('src/sim/ladder.js'), at = 'src/sim/ladder.js', R = await imp('src/sim/realm.js');
  for (let gr = 2; gr <= 8; gr++){
    const g = {realm: {}}; L.fixLadder(g); const hist = [], seenKeys = new Set(), N = 120;
    for (let c = 0; c < N; c++){
      const p = L.planLadder({grade: gr, floors: R.GRADES[gr].floors, seed: c*7919 + gr*31, site: 'police' + (c % 5), recent: L.ladderRecent(g)});
      const met = {mods: p.mods.filter(Boolean), event: p.event ? p.event.kind : null, metAuras: p.auras.slice(), twist: p.twist ? p.twist.kind : null};
      hist.push(met); L.noteLadder(g, met);
      for (const m of met.mods) seenKeys.add('mod:' + m); if (met.event) seenKeys.add('event:' + met.event); for (const a of met.metAuras) seenKeys.add('aura:' + a); if (met.twist) seenKeys.add('twist:' + met.twist); if (p.mythic) seenKeys.add('mythic');
      // the span: a condition inside the last LAD.span.mod contracts, a happening inside LAD.span.event
      for (const m of met.mods) for (let b = 1; b <= L.LAD.span.mod && b <= c; b++) if (hist[c - b].mods.includes(m)) out.push(F('error', 'ladder', `Grade ${L.ROMAN[gr]}: the ${m} condition came back ${b} contract${b > 1 ? 's' : ''} after the last (span ${L.LAD.span.mod}).`, at));
      if (met.event) for (let b = 1; b <= L.LAD.span.event && b <= c; b++) if (hist[c - b].event === met.event) out.push(F('error', 'ladder', `Grade ${L.ROMAN[gr]}: the happening "${met.event}" came back ${b} contract${b > 1 ? 's' : ''} after the last (span ${L.LAD.span.event}).`, at));
      const pool = Object.keys(L.AURAS).filter(k => L.AURAS[k].grade <= gr);
      if (c && pool.length > 3 && met.metAuras.some(a => hist[c - 1].metAuras.includes(a))) out.push(F('warn', 'ladder', `Grade ${L.ROMAN[gr]}: the elites' auras repeat from one contract to the next.`, at));
    }
    // everything the grade can hold comes now and then
    for (let g2 = 2; g2 <= gr; g2++) for (const q of L.ladderAt(g2)) if (/^(mod|event|aura|twist):/.test(q.k) && !seenKeys.has(q.k) && !(q.k === 'mod:collapsing' && R.GRADES[gr].floors < 2)) out.push(F('warn', 'ladder', `Grade ${L.ROMAN[gr]}: "${q.name}" never came in ${N} planned contracts.`, at));
    if (gr >= 6 && !seenKeys.has('mythic')) out.push(F('warn', 'ladder', `Grade ${L.ROMAN[gr]}: no mythic monster in ${N} planned contracts.`, at));
  }
  // an older save meets nothing twice in a row from its very first contract (the recent list starts empty and fills)
  return out.slice(0, 40);
}
// (eight floors at Grade VII finish at about 15,400 and 18,100 s of the contract, iq-m5-447; 14,000 stopped both on the way)
export const LADDER_CAP = 20000;
export async function live(o){
  const out = [], n = (o && o.n) || 2, { newRun, step } = await imp('src/sim/run.js'), { realOpts, gradeSites } = await imp('tools/realopts.mjs');
  for (const gr of [3, 5, 7]) for (let s = 1; s <= n; s++){ const pool = gradeSites(gr), site = pool[(s*3) % pool.length], seed = s*5153 + gr, opts = realOpts(site, seed, s);
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = newRun(Object.assign({seed, party}, opts)); while (!run.result && run.t < LADDER_CAP) step(run);
    if (!run.result) out.push(F('error', 'ladder', `A Grade ${gr} contract at ${site.name} with the ladder never finished.`, 'src/sim/delve.js'));
    else if (!run.result.ladder) out.push(F('error', 'ladder', `A Grade ${gr} contract's result says nothing of the ladder.`, 'src/sim/delve.js'));
    for (const l of run.log || []) if (/\b\d+\s*of\s*\d+\s*rooms?\b/i.test(l.text)) out.push(F('error', 'ladder', `The chronicle counts rooms: "${l.text}"`, 'src/sim/delve.js')); }
  return out;
}
