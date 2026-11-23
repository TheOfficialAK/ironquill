// The beasts made usable (iq-m5-330; src/sim/hunts.js, src/view/huntsheet.js, src/view/bossreplay.js). The policing's pass:
//   data   the tips with a HOW and the handbook page hunts; the HUNTS board's row and its Guild screen tile; the talk's
//          situation in the talk bank's FEATURES; the odds rise with every party, each less than the last, never past the
//          cap; the beast grows with every party joining (sim/beastfight.js PARTIES) and a full field of sixteen still helps
//   sim    guilds played from rank D with a hand on the beast's card: the Company sent from wherever it is, squads sent on
//          their own, a waiting room opened; each hunt is fought or settled, noted to watch again (ten at most, the great
//          ones kept), nobody appears anywhere without travelling (continuity), no fault in the hunts; a noted fight
//          rebuilt to watch ends as it ended
//   canary a hunt sent with no squad, more than ten fights kept and a fight with nobody in it must be caught
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'hunts', AT = 'src/sim/hunts.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, 'the beasts made usable: ' + t, w || AT));
  const H = await imp(AT), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), SH = await imp('src/view/sheets.js'), TB = await imp('src/sim/talkbank.js'), BF = await imp('src/sim/beastfight.js');
  for (const k of Object.keys(H.HUNT_TIPS)){ const t = TIP.tipOf(k); if (!t || !t.how || t.page !== 'hunts') err(`the tip ${k} has no HOW or does not lead to the hunts page.`, 'src/view/tips.js'); }
  if (!(HB.HANDBOOK || []).some(p => p.id === 'hunts')) err('no handbook page "hunts".', 'src/view/handbook.js');
  if (!SH.SHEETS.hunts) err('the HUNTS board has no row in the table of sheets.', 'src/view/sheets.js');
  if (!SH.GUILD_TILES.some(t => t[0] === 'hunts')) err('HUNTS is not a tile of the Guild screen.', 'src/view/sheets.js');
  if (!(SH.SHEETS.group.from || []).includes('hunts')) err('a beast\'s card is not opened from the HUNTS board in the table of sheets.', 'src/view/sheets.js');
  const feat = TB.FEATURES['iq-m5-330']; if (!feat || !(feat.topics || []).every(id => TB.TOPICS.some(T => T.id === id))) err('no talk for it in the talk bank.', 'src/sim/talkbank.js');
  // the odds: more parties, likelier, each less than the last, never past the cap
  for (const want of [36, 62, 92]){ const one = {n: 4, lv: want}; let prev = 0, step = Infinity;
    for (let k = 1; k <= 8; k++){ const p = H.huntOdds(Array.from({length: k}, () => one), want);
      if (!(p > prev)) err(`at level ${want} the odds do not rise with party ${k}.`); if (p >= H.HUNT.cap) err(`at level ${want} the odds reach the cap with ${k} parties (never a sure win).`);
      if (k > 1 && p - prev > step + 1e-9) err(`at level ${want} party ${k} adds more than the one before (no diminishing return).`); step = p - prev; prev = p; }
    const p1 = H.huntOdds([one], want); if (p1 < .35 || p1 > .65) err(`one at-level party of four reads ${p1.toFixed(2)}, not about even.`); }
  if (H.huntOdds([{n: 4, lv: 200}], 36) > H.HUNT.cap || H.HUNT.cap >= 1) err('a far stronger party reads past the cap, or the cap is a sure win.');
  if (!H.ODDS_WORDS.length || H.ODDS_WORDS.some(([, w]) => /\d/.test(w))) err('the odds are said with a number.');
  // the beast grows with every party; a full field of sixteen still kills it sooner than eight
  const KD = await imp('src/sim/beastdata.js'), grow = (n, parties) => { const f = {maxHp: 1000, hp: 1000, scale: 1}, run = {heroes: Array.from({length: n}, (_, i) => ({id: i}))}; BF.beastDress(run, f, 'thornback', {parties}); return f; };
  const a = grow(8, 1), b = grow(8, 3), c = grow(16, 4);
  if (!(b.maxHp > a.maxHp)) err('the beast does not grow with the parties joining.', 'src/sim/beastfight.js');
  if (!(c.maxHp/16 < a.maxHp/8)) err('a full field of sixteen does not help against the beast more than eight do.', 'src/sim/beastfight.js');
  void KD;
  if (!out.length) out.push(F('info', AREA, `the beasts made usable: ${Object.keys(H.HUNT_TIPS).length} tips, the hunts page, the board's row and tile, the talk; the odds from ${H.huntOdds([{n: 4, lv: 36}], 36).toFixed(2)} with one party to ${H.huntOdds(Array.from({length: 8}, () => ({n: 4, lv: 36})), 36).toFixed(2)} with eight, under ${H.HUNT.cap}`));
  return out; }

export async function sim({days = 70} = {}){
  const out = [], err = (t, w) => out.push(F('error', AREA, 'the beasts made usable: ' + t, w || AT));
  const RD = await import('../beastroad277.mjs'), H = await imp(AT), RP = await imp('src/view/bossreplay.js');
  const play = (mode, from) => { let sent = null; const R = RD.playGuild(0, days, {rank: 'D', level: 36, hook: g => {
      const B = g.realm.beasts; if (sent || !B || B.hunt || (g.realm.lastDay || 0) < from) return; const b = (B.list || []).find(x => !x.gone && !x.hunted && !x.claim); if (!b) return;
      const S = H.squadChoices(g, b), pick = S.map(s => s.id); if (mode === 'squads' && !S.length) return;
      const r = mode === 'company' ? H.sendCompany(g, b.id, pick) : mode === 'squads' ? H.sendSquads(g, b.id, pick) : H.openRoom(g, b.id, 'public', pick);
      if (!r) sent = {day: g.realm.lastDay, b: b.id, kind: b.kind, n: pick.length, room: mode === 'room' ? JSON.parse(JSON.stringify(B.hunt.room)) : null};
      for (const f of H.huntFaults(g)) err(`${mode}: ${f}`); }});
    return Object.assign(R, {sent}); };
  const seen = {};
  for (const [mode, from] of [['company', 0], ['squads', 0], ['room', 0]]){
    const R = play(mode, from), g = R.g, F0 = (g.realm.bossFights || {list: [], great: []});
    if (!R.sent){ out.push(F(mode === 'squads' ? 'warn' : 'error', AREA, `the beasts made usable: no hunt could be sent by ${mode} in ${days} days from rank D.`, AT)); continue; }
    for (const b of R.breaks) err(`${mode}: a continuity break: ${b.text || b.k || JSON.stringify(b).slice(0, 80)}`);
    for (const f of H.huntFaults(g)) err(`${mode}: ${f}`);
    if (F0.list.length > H.HUNT.keep) err(`${mode}: ${F0.list.length} fights kept, past ten.`);
    const after = F0.list.concat(F0.great).filter(e => e.day >= R.sent.day && e.beast === R.sent.kind);
    if (!after.length) err(`${mode}: the hunt sent on day ${R.sent.day} left no fight to watch again.`);
    if (mode === 'squads' && after.length && !after.some(e => (e.squads || []).length)) err('squads sent alone: their fight names no squad.');
    if (mode === 'room' && !(R.sent.room && R.sent.room.sets > R.sent.room.made)) err('a waiting room opened with no time to wait for guests.');
    const e = after[0]; if (e){ const sc = RP.bossScene(e); if (!sc) err(`${mode}: a noted fight could not be rebuilt to watch.`, 'src/view/bossreplay.js');
      else { const RN = await imp('src/sim/run.js'), res = RN.resolveScene(sc.o).result, won = !!(res.bt && res.bt.hpF <= 0); if (won !== e.won) out.push(F('warn', AREA, `the beasts made usable: ${mode}: the fight watched again ends otherwise than it did (the ladder ran out).`, 'src/view/bossreplay.js')); } }
    seen[mode] = {day: R.sent.day, fights: after.length, won: after.filter(x => x.won).length}; }
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `the beasts made usable: ${Object.entries(seen).map(([k, v]) => `${k} sent on day ${v.day}, ${v.fights} fight${v.fights === 1 ? '' : 's'} noted, ${v.won} won`).join('; ')}`));
  return out; }

/* the canary (tools/police/canaries.mjs): a hunt sent with no squad, too many fights kept and a fight with nobody in it */
export async function canary(){
  const H = await imp(AT);
  const g = {clock: 0, realm: {beasts: {list: [], hunt: {id: 9, noCo: true, called: []}}, bossFights: {n: 12, list: Array.from({length: 11}, (_, i) => ({id: i + 1, party: i ? [{name: 'A'}] : []})), great: []}}};
  const f = H.huntFaults(g), want = [/squads sent alone with no squad/, /more boss fights kept than ten/, /with nobody in it/].filter(re => !f.some(t => re.test(t)));
  return want.length ? [F('error', 'canary', `the hunts: the check missed ${want.map(String).join(', ')}.`, AT)] : []; }
