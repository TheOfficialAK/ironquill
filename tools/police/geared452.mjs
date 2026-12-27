// Gear reaching the whole guild (452; the user, 27 Dec: "i see so many of my guild members wearing uncommon or below even
// though the company farms so many rares above"): a rare in the stash goes on whoever is at home in uncommon once a day,
// not only as the Company sets out; a squad is fitted as it sets out; what the Company's pack holds for those at home rides
// there without waiting for a full pack. Canary: with only the Company's setting out, none of it happens.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), NAME = 'gear for the whole guild';
export async function check(o = {}){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w)), G = await imp('src/sim/guild.js'), CA = await imp('src/sim/camps.js'), PK = await imp('src/sim/pack.js'), I = await imp('src/sim/items.js'), { rng } = await imp('src/sim/rng.js'), SQ = await imp('src/sim/squads.js'), { HOUR, DAY, dayNo } = await imp('src/sim/realm.js'), { fitGain } = await imp('src/sim/run.js');
  const mk = () => { const g = G.newGuild(); g.clock = 40*DAY + 9*HOUR; g.gold = 20000; g.realm.trip = {phase: 'home', place: 'town', party: ['Brann', 'Wren', 'Odrin', 'Brynja'], carry: [], events: [], mods: {}, readyAt: 1e12};
    for (const [i, c] of ['knight', 'cleric', 'ranger', 'mage'].entries()) g.heroes['Hand' + i] = {cls: c, lv: 20, xp: 0, acumen: .6, traits: [], perks: [], duty: 'party', mood: 0, gear: Object.fromEntries(I.SLOTS.map((s, k) => [s, Object.assign(I.makeItem(rng(i*20 + k), 18, 1, 'unc', {slot: s === 'ring2' ? 'ring' : s, kind: s === 'weapon' ? I.KIT[c].weapon[0] : s === 'offhand' ? I.KIT[c].offhand[0] : ['helm', 'chest', 'gloves', 'boots'].includes(s) ? I.KIT[c].armour : undefined}), {uid: `w${i}${k}`})]))}; return g; };
  /* a rare that is an upgrade for them by the Steward's own bar */
  const HANDS = mk().heroes, rare = (uid, slot, cls) => { for (let i = 1; i < 60; i++){ const it = Object.assign(I.makeItem(rng(i), 22, 2, 'rar', {slot, kind: I.KIT[cls].armour}), {uid}); if (fitGain(Object.values(HANDS).find(h => h.cls === cls && h.lv === 20), it, slot).ok) return it; } throw Error('no rare found that is an upgrade'); };
  const wears = (g, n, uid) => Object.values(g.heroes[n].gear).some(q => q && q.uid === uid), any = (g, uid) => Object.keys(g.heroes).some(n => wears(g, n, uid));
  { const g = mk(); for (const n of ['Hand1', 'Hand2', 'Hand3']) delete g.heroes[n]; g.stash = [rare('ra', 'helm', 'knight')]; if (o.old) g.realm.ownDay = dayNo(g); CA.basesHour(g); if (!wears(g, 'Hand0', 'ra')) err('A rare helm lay in the stash all day while a knight at home wore an uncommon one.', 'src/sim/camps.js basesHour'); }
  { const g = mk(); g.realm.ownDay = 1e9; g.squads = undefined; SQ.fixSquads(g).list.push({id: 1, name: 'the Test', leader: 'Hand0', members: ['Hand0', 'Hand1', 'Hand2', 'Hand3'], seats: 4, cols: [0, 0], trip: null, readyAt: 0, record: {won: 0, lost: 0, gold: 0, renown: 0}, purse: 5000, steward: 'contracts', order: 'contracts'}); g.stash = [rare('rb', 'chest', 'knight')];
    if (o.old) g.stash = []; let q = null; for (let i = 0; i < 60 && !(q = SQ.fixSquads(g).list.find(x => x.id === 1 && x.trip)); i++){ g.clock += HOUR; SQ.squadsHour(g, {}); }
    if (!q) err('The squad never set out (this check needs a look).', 'tools/police/geared452.mjs'); else if (!any(g, 'rb')) err('A squad set out with a rare for one of them left in the stash.', 'src/sim/squads.js squadsHour'); }
  { const g = mk(), P = PK.fixPack(g); P.items = [rare('rc', 'helm', 'knight'), rare('rd', 'chest', 'cleric'), rare('re', 'helm', 'ranger'), rare('rf', 'chest', 'mage')]; if (o.old) P.homeDay = dayNo(g); const n0 = P.items.length, n = PK.sendHome(g), C = ((g.realm.couriers || {}).list || []).find(c => c.kind === 'carrier');
    if (!n || !C || C.cargo.items.length + P.items.length !== n0) err(`Rares for heroes at home stayed in the pack (${n} sent of ${n0}).`, 'src/sim/pack.js sendHome');
    if (PK.sendHome(g)) err('A second carrier left the same day.', 'src/sim/pack.js sendHome'); }
  if (!out.length) out.push(F('info', NAME, 'A rare in the stash reaches those at home within the day and a squad as it sets out; the pack sends home what they would wear.', ''));
  return out; }
export const canary = async () => (await check({old: true})).filter(e => e.sev === 'error').length >= 3;
