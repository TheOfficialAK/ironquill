// Checks for iq-m5-063: gear in the player's hands, and care for the hurt.
//   data   every new tip has its words, HOW and handbook page; the Charter's GEAR modes; a hand-made guild: a piece kept
//          for a hero survives the Steward's clearing, tidying and fitting and is fitted on nobody else; a piece is never
//          handed between heroes in different places (the hall and the road), nor inside a dungeon; WEAR, TAKE OFF,
//          GIVE TO and SWAP keep every piece once; a player's choice is never fitted over (unless allowed); dressings and
//          draughts only ever shorten a light wound, never touch a grave one, and never act at the hall; the revive
//          skill is the cleric's, at level 18, with its icon, animation and friendly telegraph
//   sim    guilds played for weeks with the player's hand on gear (swaps at the hall and on the road, kept pieces): the
//          continuity engine's gear check never fires; kept pieces are never sold; wounds tended never grow; the
//          Company's care stays within what it can carry
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  const out = [], at = 'src/sim/gear.js', GE = await imp('src/sim/gear.js'), CA = await imp('src/sim/care.js'), G = await imp('src/sim/guild.js'), I = await imp('src/sim/items.js'),
    RNG = await imp('src/sim/rng.js'), R = await imp('src/sim/realm.js'), SK = await imp('src/sim/skills.js'), HB = await imp('src/view/handbook.js');
  for (const [k, t] of Object.entries({...GE.GEAR_TIPS, ...CA.CARE_TIPS})){ if (!t.what || !t.forWhat || !t.how) out.push(F('error', 'gear', `The tip "${k}" lacks its words, what it is for or its HOW.`, at));
    if (!HB.pageFor(k)) out.push(F('error', 'gear', `The tip "${k}" leads to no handbook page.`, 'src/view/handbook.js KEY_PAGE')); }
  for (const m of GE.FIT_MODES) if (!GE.FIT_WORD[m] || !GE.GEAR_TIPS['fitGear:' + m]) out.push(F('error', 'gear', `The Charter's GEAR mode ${m} has no words.`, at));
  // the revive
  const S = SK.skillOf('c_rise'); if (!S || S.cls !== 'cleric' || S.kind !== 'revive' || !(S.lv >= 16 && S.lv <= 20)) out.push(F('error', 'skills', 'Raise the Fallen is not the cleric\'s revive at a middle level (16 to 20).', 'src/sim/skills.js'));
  { const SA = await imp('src/view/skillart.js').catch(() => null), SF = await imp('src/view/skillfx.js');
    if (SA && !SA.hasSkillIcon('c_rise')) out.push(F('error', 'skills', 'Raise the Fallen has no icon.', 'src/view/skillart.js'));
    if (!SF.SKILL_ANIM.c_rise) out.push(F('error', 'skills', 'Raise the Fallen has no animation.', 'src/view/skillfx.js'));
    for (const id of ['c_mend', 'k_whirl', 'm_meteor', 'c_rise', 'c_sanct']) if (!SF.teleOf(id)) out.push(F('error', 'skills', `${id} draws no friendly telegraph.`, 'src/view/skillfx.js TELE_AT')); }
  // a hand-made guild: the founders at the hall, a piece kept for the ranger
  const g = G.newGuild(); g.realm.seed = 6301; const names = Object.keys(g.heroes), by = c => names.find(n => g.heroes[n].cls === c), r = RNG.rng(9);
  for (const n of names){ g.heroes[n].lv = 20; g.heroes[n].gear = I.starterKit(RNG.rng(n.length), g.heroes[n].cls, 20); }
  const kn = by('paladin') || by('knight'), rg = by('ranger'), cl = by('berserker') || by('cleric'), mg = by('mage');      // (the founders since round 11: a paladin, a ranger, a mage and a berserker)
  const ring = I.makeItem(r, 22, 0, 'epi', {slot: 'ring', kind: 'ring'}); ring.uid = 'i' + (g.nextItem++); g.stash.push(ring);
  if (GE.keepPiece(g, ring.uid, rg) !== 'ok') out.push(F('error', 'gear', 'KEEP FOR failed on a ring in the stash.', at));
  G.stewardEquip(g); G.clearStash(g); G.tidy(g);
  const wornBy = Object.entries(g.heroes).find(([n, h]) => Object.values(h.gear).includes(ring));
  if (!g.stash.includes(ring) && !(wornBy && wornBy[0] === rg)) out.push(F('error', 'gear', `A piece kept for ${rg} was ${wornBy ? 'fitted on ' + wornBy[0] : 'sold or salvaged'} by the Steward.`, 'src/sim/guild.js'));
  // swaps at the hall keep every piece once; a choice is never fitted over
  const count = () => { const u = []; for (const it of g.stash) u.push(it); for (const h of Object.values(g.heroes)) for (const s of I.SLOTS) if (h.gear[s]) u.push(h.gear[s]); return u; };
  const am = I.makeItem(r, 20, 0, 'rar', {slot: 'amulet', kind: 'amulet'}); g.heroes[kn].gear.amulet = am; const before = count().length;
  if (GE.givePiece(g, kn, 'amulet', cl, false) !== 'ok' || g.heroes[cl].gear.amulet !== am) out.push(F('error', 'gear', 'GIVE TO between two heroes at the hall failed.', at));
  if (GE.wearPiece(g, mg, 'amulet', am) !== 'ok' || g.heroes[mg].gear.amulet !== am) out.push(F('error', 'gear', 'WEAR from another hero at the hall failed.', at));
  if (count().length !== before || new Set(count()).size !== count().length) out.push(F('error', 'gear', 'Handing gear about lost or doubled a piece.', at));
  if (!am.pinned) out.push(F('error', 'gear', 'A piece the player handed over is not marked chosen.', at));
  { const better = I.makeItem(r, 22, 0, 'epi', {slot: 'amulet', kind: 'amulet'}); better.power = am.power*3; better.uid = 'i' + (g.nextItem++); g.stash.push(better); GE.allowUpgrades(g, mg, 'amulet', false); G.stewardEquip(g);      // (chosen with the better one in the stash already: it stays, 433)
    if (g.heroes[mg].gear.amulet !== am) out.push(F('error', 'gear', 'The Steward fitted something the guild already had over a piece the player chose.', 'src/sim/guild.js stewardEquip'));
    g.charter.fitGear = 'none'; GE.allowUpgrades(g, mg, 'amulet', true); G.stewardEquip(g);
    if (g.heroes[mg].gear.amulet !== am) out.push(F('error', 'gear', 'With GEAR in the player\'s hands the Steward still fitted a piece.', 'src/sim/guild.js stewardEquip'));
    g.charter.fitGear = 'all'; }
  // across the map: the Company on the road, a hero at the hall
  g.realm.trip = {phase: 'out', party: [kn, rg, mg], carry: [], dest: 'town', from: 'hall', start: 0};
  { const it = g.heroes[cl].gear.amulet || g.heroes[cl].gear.ring; const sl = g.heroes[cl].gear.amulet ? 'amulet' : 'ring';
    if (it && GE.givePiece(g, cl, sl, kn, false) === 'ok') out.push(F('error', 'gear', 'A hero at the hall handed gear to one on the road.', at));
    if (GE.slotChoices(g, kn, 'amulet').some(c => c.from === 'stash' || c.from === cl)) out.push(F('error', 'gear', 'A hero on the road was offered a piece from the hall.', at)); }
  g.realm.trip.phase = 'delve'; g.realm.trip.site = 'sexton';
  if (GE.takeOff(g, kn, 'weapon') !== 'where') out.push(F('error', 'gear', 'A hero changed gear inside a dungeon.', at));
  // care: a light wound shortened, never lengthened; a grave one untouched; nothing at the hall
  g.realm.trip = {phase: 'home', place: 'town', party: [kn, rg, mg, cl], carry: [], arrived: 0};
  const HOUR = R.HOUR; g.clock = 10*R.DAY; const K = CA.fixCare(g); K.dress = 2; K.draught = 2;
  const h1 = g.heroes[rg], h2 = g.heroes[mg]; h1.injuredUntil = g.clock + 12*HOUR; h2.injuredUntil = g.clock + 6*24*HOUR; h2.graveUntil = h2.injuredUntil;
  const u1 = h1.injuredUntil, u2 = h2.injuredUntil; CA.careHour(g);
  if (!(h1.injuredUntil < u1)) out.push(F('error', 'care', 'A light wound with the Company was not shortened by its care.', 'src/sim/care.js'));
  if (h1.injuredUntil > u1 || h1.injuredUntil < g.clock) out.push(F('error', 'care', 'Care made a wound longer, or ended it in the past.', 'src/sim/care.js'));
  if (u1 - h1.injuredUntil > (CA.CARE.dress.cap + CA.CARE.draught.cap)*HOUR + 1) out.push(F('error', 'care', 'Care took more off a wound than its caps allow.', 'src/sim/care.js'));
  if (h2.injuredUntil !== u2) out.push(F('error', 'care', 'A grave wound was dressed in the field: it must go to the healers.', 'src/sim/care.js'));
  { const before = h1.injuredUntil; CA.careHour(g); if (h1.injuredUntil !== before) out.push(F('error', 'care', 'A wound was dressed twice.', 'src/sim/care.js')); }
  g.realm.trip = {phase: 'home', place: 'hall', party: [kn, rg, mg, cl], carry: []}; h1.care = null; h1.injuredUntil = g.clock + 12*HOUR; const u3 = h1.injuredUntil; CA.careHour(g);
  if (h1.injuredUntil !== u3) out.push(F('error', 'care', 'Field care was used at the hall, where the infirmary tends the wounded.', 'src/sim/care.js'));
  for (const f of CA.careFaults(g)) out.push(F('error', 'care', f, 'src/sim/care.js'));
  return out;
}

export async function sim(opts){
  const out = [], N = opts.guilds || 2, DAYS = opts.days || 21, seen = new Map();
  const add = (sev, area, text, where) => { const k = sev + area + text.replace(/\d+/g, '#'); if (seen.has(k)){ seen.get(k).n++; return; } const f = F(sev, area, text, where); f.n = 1; seen.set(k, f); out.push(f); };
  const R = await imp('src/sim/realm.js'), GE = await imp('src/sim/gear.js'), CA = await imp('src/sim/care.js'), CT = await imp('src/sim/continuity.js'), I = await imp('src/sim/items.js');
  let swaps = 0, kept = 0, tended = 0;
  for (let k = 0; k < N; k++){
    const {g, advance} = await player(6300 + k*577), HOUR = R.HOUR; let prev = CT.snapshot(g); const keep = new Map();
    for (let h = 0; h < DAYS*24; h++){ const where = `guild ${k}, day ${R.dayNo(g)} ${h % 24}:00`;
      // the player's hand: every few hours, wear the best choice on someone's slot, or keep a stash piece for someone
      if (h % 7 === 3){ const ns = Object.keys(g.heroes); const n = ns[h % ns.length], sl = I.SLOTS[h % I.SLOTS.length], c = GE.slotChoices(g, n, sl)[0];
        if (c && GE.wearPiece(g, n, sl, c.it) === 'ok') swaps++; }
      if (h % 11 === 5){ const it = (g.stash || []).find(q => !q.keepFor && !q.locked); const n = it && Object.keys(g.heroes).find(m => I.canUse(g.heroes[m].cls, it)); if (n && GE.keepPiece(g, it.uid, n) === 'ok'){ keep.set(it.uid, n); kept++; } }
      const inj0 = {}; for (const [n, hh] of Object.entries(g.heroes)) inj0[n] = hh.injuredUntil || 0;
      try { advance(HOUR); } catch (e){ add('error', 'crash', `The simulation crashed: ${e.message}`, `${where} · ${String(e.stack).split('\n')[1] || ''}`.trim()); break; }
      for (const b of CT.continuity(g, prev)) if (b.k === 'gear-hand' || b.k === 'dup-item') add('error', b.k, b.text, where);
      prev = CT.snapshot(g);
      for (const f of CA.careFaults(g, inj0)) add('error', 'care', f, where);
      for (const hh of Object.values(g.heroes)) if (hh.care && hh.care.at === g.clock) tended++;
      // a kept piece is never sold or salvaged: it is in the stash, the pack, a carrier's load, or worn by its hero (or stolen in a raid)
      for (const [uid, n] of keep){ const inStash = (g.stash || []).some(q => q.uid === uid), inPack = (((g.company || {}).pack || {}).items || []).some(q => q.uid === uid);
        const worn = Object.entries(g.heroes).find(([, hh]) => I.SLOTS.some(s => hh.gear && hh.gear[s] && hh.gear[s].uid === uid));
        const raided = ((g.realm.raids || {}).log || []).length > 0;
        if (worn){ if (worn[0] !== n && !(worn[1].gear && I.SLOTS.some(s => worn[1].gear[s] && worn[1].gear[s].uid === uid && worn[1].gear[s].pinned))) add('error', 'gear', `A piece kept for ${n} was fitted on ${worn[0]} by the Steward.`, where); keep.delete(uid); }
        else if (!inStash && !inPack && !raided && g.heroes[n]) add('error', 'gear', `A piece kept for ${n} left the stash without being worn (sold or salvaged).`, where); } } }
  out.push(F('info', 'gear', `${N} guilds, ${DAYS} days: ${swaps} pieces worn by the player's hand, ${kept} kept for a hero, ${tended} wounds tended by field care.`, 'tools/police/gearcare.mjs'));
  for (const f of out) if (f.n > 1) f.text += ` (seen ${f.n} times)`;
  return out;
}
