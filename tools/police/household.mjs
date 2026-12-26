// Checks for iq-m5-041: the household of the Guild Quarter and the Company's pack.
//   data   every kind of helper has its words, wage and sizes; the household fits its beds at every stage of the seat;
//          the effects at full staffing are exactly the signed-off card; nothing in the household gives renown or
//          levels; the household's wages at the seat cost about one or two seasoned heroes; every look is drawn
//   sim    guilds played with a player's hand (gear bought in person far from the hall): nothing bought or found away
//          reaches the hall's stash before the Company (or a carrier) does; the pack is empty once the Company is home;
//          its load stays bounded; raiders never touch it; the household fits its beds, is paid through the ledger, is
//          never hired below the reserve, and never stands in a raid
import fs from 'fs';
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  const out = [], HH = await imp('src/sim/household.js'), PK = await imp('src/sim/pack.js'), G = await imp('src/sim/guild.js'), HG = await imp('src/sim/hallgrid.js'), ST = await imp('src/sim/steward.js'), R = await imp('src/sim/realm.js');
  const at = 'src/sim/household.js';
  for (const k of HH.ROLE_ORDER){ const Ro = HH.ROLES[k];
    if (!Ro || !(Ro.wage > 0)) out.push(F('error', 'household', `The ${k} has no wage.`, at));
    if (!HH.HOUSEHOLD_TIPS[k] || !HH.HOUSEHOLD_TIPS[k].what || !HH.HOUSEHOLD_TIPS[k].forWhat) out.push(F('error', 'household', `The ${k} has no words for the tap popup (HOUSEHOLD_TIPS).`, at));
    if (Ro.want && Ro.want.some((v, i) => i && v < Ro.want[i - 1])) out.push(F('error', 'household', `${Ro.name}: the seat wants fewer as it grows.`, at)); }
  for (const k of ['household', 'lodge', 'wages']) if (!HH.HOUSEHOLD_TIPS[k]) out.push(F('error', 'household', `No popup words for the ${k}.`, at));
  for (const k of ['pack', 'packLoad', 'wornAtOnce', 'cabinet']) if (!PK.PACK_TIPS[k]) out.push(F('error', 'pack', `No popup words for ${k}.`, 'src/sim/pack.js'));
  for (const t of Object.values({...HH.HOUSEHOLD_TIPS, ...PK.PACK_TIPS})) for (const s of [t.title, t.what, t.forWhat]) if (/\.\.\.|…/.test(s)) out.push(F('error', 'text', `"${s}" is cut short with dots.`, at));
  // sizes by the stage of the seat: none at the ruin, 3-6 restored, 10-18 with the grounds, 24-40 at the seat (the card)
  const RANGE = [[0, 0], [3, 6], [10, 18], [24, 40]];
  for (let s = 0; s < 4; s++){ const want = HH.ROLE_ORDER.filter(k => HH.ROLES[k].want).reduce((a, k) => a + HH.ROLES[k].want[s], 0), beds = HH.HOUSE_TUNE.beds[s];
    if (beds !== RANGE[s][1]) out.push(F('error', 'household', `Stage ${s} has ${beds} beds; the card says up to ${RANGE[s][1]}.`, at));
    if (s && Math.min(want, beds) < RANGE[s][0]) out.push(F('warn', 'household', `At stage ${s} the seat wants only ${want}: below the card's ${RANGE[s][0]}.`, at)); }
  // a seasoned guild at the seat of the guild, fully staffed: the card's effects exactly, and the cost of one or two heroes
  const g = G.newGuild(); g.realm.seed = 4141; g.realm.rank = 'S'; g.realm.renown = R.RANKS[R.RANKS.length - 1][1];
  for (const k of ['barracks', 'tavern', 'infirmary', 'yard', 'chapel', 'forge', 'archive', 'trophy', 'maproom']) g.rooms[k] = 3; g.rooms.vault = 5;
  for (const h of Object.values(g.heroes)) h.lv = 85;
  if (HG.hallStage(g) !== 3) out.push(F('error', 'household', `A rank S guild with every room built is at stage ${HG.hallStage(g)}, not the seat.`, 'src/sim/hallgrid.js hallStage'));
  if (!HG.buildHall(g).rooms.lodge || HG.buildHall(g).rooms.lodge.state !== 'built') out.push(F('error', 'household', 'The household lodge is not raised at the seat of the guild.', 'src/sim/hallgrid.js GROUNDS_B'));
  { const g0 = G.newGuild(); if (HG.buildHall(g0).rooms.lodge.state !== 'ruin') out.push(F('error', 'household', 'The household lodge stands at the ruin; it should be a foundation until the hall is restored.', 'src/sim/hallgrid.js')); }
  const H = HH.fixHousehold(g); g.clock = 50*R.DAY;
  for (const k of HH.ROLE_ORDER){ for (let i = HH.countOf(g, k); i < HH.wantOf(g, k); i++){ const m = HH.hireHelper(g, k, 'you'); if (m){ m.state = 'home'; m.at = 0; } } }
  const fx = HH.hhFx(g), CARD = {upkeep: .9, mood: 1.05, mat: .95, order: .95, courierFee: .75, courierPace: .9, warn: 1, mend: .1, forge: 1.1, journey: .95, draught: .9, porter: 1};
  for (const [k, v] of Object.entries(CARD)) if (Math.abs(fx[k] - v) > 1e-9) out.push(F('error', 'household', `At full staffing the household's ${k} is ${fx[k]}, not the card's ${v}.`, at));
  const wages = HH.householdWages(g), hero = ST.heroWage({lv: 85});
  if (!(wages >= hero*.8 && wages <= hero*2.6)) out.push(F('warn', 'household', `The seat's household costs ${wages} gold a day: not about one or two seasoned heroes (${hero} each).`, at));
  if (H.list.length > HH.beds(g)) out.push(F('error', 'household', `The seat's household (${H.list.length}) is more than its beds (${HH.beds(g)}).`, at));
  // the three-month road: nothing in the household gives renown or levels
  const src = fs.readFileSync(path.join(ROOT, at), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  if (/renown\s*[+\-]?=|gainXp|\.xp\s*[+\-]?=|\.lv\s*[+\-]?=/.test(src)) out.push(F('error', 'household', 'The household gives renown or levels: it must never shorten the three-month road.', at));
  // the household never fights: raiders meet heroes only
  { const VA = await imp('src/sim/vault.js'), D = VA.raidDefenders(g, 12, []); for (const d of D) if (!g.heroes[d.name]) out.push(F('error', 'household', `${d.name} stands in a raid but is not a hero.`, 'src/sim/vault.js raidDefenders')); }
  // every look the Quarter's walkers ask for is drawn
  { const META = (await imp('src/gfx/atlas-meta.js')).META; for (const r of ['novice', 'porter', 'cook', 'clerk', 'courier', 'scout', 'aide', 'apprentice', 'groom', 'gardener', 'steward']) for (const v of ['', '_b']) if (!META['hs_' + r + v]) out.push(F('error', 'art', `The household look hs_${r}${v} is not in the atlas.`, 'tools/art/household.py')); }
  return out; }

/* guilds played with a player's hand: goods follow the Company; the household is paid, housed and kept out of fights */
export async function sim(opts){
  const out = [], N = opts.guilds || 3, DAYS = opts.days || 30, seen = new Map();
  const add = (sev, area, text, where, fix) => { const k = sev + area + text.replace(/\d+/g, '#'); if (seen.has(k)){ seen.get(k).n++; return; } const f = F(sev, area, text, where, fix); f.n = 1; seen.set(k, f); out.push(f); };
  const S = await imp('src/sim/services.js'), R = await imp('src/sim/realm.js'), HH = await imp('src/sim/household.js'), PK = await imp('src/sim/pack.js'), ST = await imp('src/sim/steward.js'), G = await imp('src/sim/guild.js'), I = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), CT = await imp('src/sim/continuity.js'), L = await imp('src/sim/ledger.js'), CM = await imp('src/sim/company.js');
  let bought = 0, unpacked = 0, packed = 0, robbed = 0, hires = 0;
  for (let k = 0; k < N; k++){
    const {g, advance} = await player(7300 + k*613), HOUR = R.HOUR;
    if (k % 2 === 1){ for (const [n, h] of Object.entries(g.heroes)){ h.lv = 26; h.gear = I.starterKit(RNG.rng(k*37 + n.length), h.cls, 26); } g.realm.renown = 16000; g.realm.rank = 'C'; for (const r of ['barracks', 'tavern', 'infirmary', 'forge', 'archive', 'maproom', 'chapel']) g.rooms[r] = 2; g.gold = 6000; L.books(g).bal = g.gold; R.chart(g); }
    let prev = CT.snapshot(g), raids = (g.realm.raids && g.realm.raids.log || []).length, wagesBooked = 0, lastN = 0;
    for (let h = 0; h < DAYS*24; h++){ const where = `guild ${k}, day ${R.dayNo(g)} ${h % 24}:00`;
      const T = g.realm.trip;
      if (k % 2 === 1 && h === 30) CM.setNext(g, 'highmoor');
      if (h % 24 === 14 && T && T.phase === 'home' && T.place && S.inPerson(g, T.place)){ const gs = S.servicesAt(T.place).find(q => q.what === 'gear');
        if (gs){ const it = S.shelf(g, T.place, gs.svc).find(q => q.price < g.gold/4); if (it && S.buyHere(g, T.place, gs.svc, {uid: it.uid}, c => PK.goods(g, c, 'bought', q => G.addToStash(g, q)), null) === 'ok') bought++; } }
      const P0 = new Set(((g.company && g.company.pack && g.company.pack.items) || []).map(it => it.uid)), ph0 = T && T.phase, gold0 = g.gold, n0 = HH.members(g).length, lt0 = ((g.life || {}).tally || {}).gold || 0, res0 = ST.reserve(g);
      try { advance(HOUR); } catch (e){ add('error', 'crash', `The simulation crashed: ${e.message}`, `${where} · ${String(e.stack).split('\n')[1] || ''}`.trim()); break; }
      for (const b of CT.continuity(g, prev)) if (b.k === 'pack' || b.k === 'household' || b.k === 'dup-item') add('error', b.k, b.text, where);
      prev = CT.snapshot(g);
      // raiders never touch the pack
      const rl = (g.realm.raids && g.realm.raids.log || []).length; if (rl > raids){ raids = rl; const P1 = new Set(((g.company && g.company.pack && g.company.pack.items) || []).map(it => it.uid)); const T1 = g.realm.trip;
        /* (a full pack is sorted out where the Company comes to rest, sold, sent by carrier or salvaged: in an hour it did, only what the raiders hold was theirs to take, 440) */ const rested = T1 && T1.phase === 'home' && ph0 !== 'home', theirs = new Set((g.realm.raids.stolen || []).flatMap(q => q.items || []).map(it => it.uid));
        if (T1 && !(T1.phase === 'home' && T1.place === 'hall')) for (const u of P0) if (!P1.has(u) && (!rested || theirs.has(u)) && !(g.stash || []).some(it => it.uid === u) && !Object.values(g.heroes).some(h => Object.values(h.gear || {}).some(it => it && it.uid === u))) add('error', 'pack', 'A raid on the hall took something out of the Company\'s pack, far away.', where); }
      // the household: within its beds, never hired below the reserve
      const n1 = HH.members(g).length; if (n1 > n0){ hires += n1 - n0; if (g.gold - Math.min(0, (((g.life || {}).tally || {}).gold || 0) - lt0) < Math.min(res0, ST.reserve(g)) - 1 && HH.members(g).some(m => m.by === 'steward' && m.state === 'coming' && m.since === R.dayNo(g))) add('error', 'household', `The Steward hired a helper and left the coffers (${Math.round(g.gold)}) below the reserve (${ST.reserve(g)}).`, where); }
      if (n1 > HH.beds(g)) add('error', 'household', `The household has ${n1} helpers and ${HH.beds(g)} beds.`, where);
      if (!Number.isInteger(g.gold)) add('error', 'household', `The guild's gold is ${g.gold}, not a whole number: the household's wages must be paid in whole coins.`, where);
      const PKp = g.company && g.company.pack; if (PKp) packed = Math.max(packed, PKp.items.length); }
    const B = ST.allBooks(g); wagesBooked += (B.o || {}).household || 0;
    const Pp = (g.company && g.company.pack) || {}; robbed += Pp.lost || 0; unpacked += (g.stash || []).filter(it => it.via === 'company').length;
    if (HH.lodgeUp(g) && !HH.members(g).length && g.charter.stewardBuilds !== false) add('warn', 'household', 'The lodge stands but the Steward has taken on nobody.', `guild ${k}, day ${R.dayNo(g)}`, 'Check stewardHire in src/sim/household.js against the reserve.'); }
  out.push(F('info', 'household', `${N} guilds, ${DAYS} days: ${hires} helpers taken on, ${bought} pieces bought in person away from the hall, the pack held at most ${packed} pieces, ${robbed} lost or left behind.`, 'tools/police/household.mjs'));
  for (const f of out) if (f.n > 1) f.text += ` (seen ${f.n} times)`;
  return out; }
