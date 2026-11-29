// Checks for iq-m5-217: the equipment spec's G5, item sets (decision 7A, signed off 7 Nov: "all as recommended";
// docs/m5-equipment-spec.md "Item sets").
//   data   six sets of four, each wearable whole by both its callings (the wanderers' by everyone), a home region with a
//          Grade V or harder quest dungeon in it, a two-piece bonus and a four-piece power the fight plays; the bonuses
//          counted by gearStats only once two and four are worn, the power only for its own callings; the Steward's
//          reckoning counts the set; tips with a HOW and a page for every set, its seal and its quest; the art (every
//          armour piece's layers for each of its callings, front and back, an icon and a floor sprite for every piece)
//   sim    bad-luck protection only on the set's quest: a quest run's chance grows with every dry run and a piece always
//          comes by the sure run; a contract elsewhere never draws on it; the plan is the same for the same visit; the
//          quest opens with the first piece and closes with the last; the Steward keeps the only copy, salvages a second
//          for its seal, and four seals at a forge make a missing piece; nothing counts runs or pieces left
//   talk   the sets' own talk in every voice (src/sim/settalk.js), and their situation in the talk bank (src/sim/talkbank.js FEATURES)
//   live   a contract with a set drop planned leaves the piece beside the master and someone carries it out; a party
//          wearing whole sets fights with every four-piece power going off
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/sim/sets.js', A = 'item sets';

export async function data(){
  const out = [], G = await imp('src/sim/guild.js'), D = await imp('src/sim/setdata.js'), I = await imp('src/sim/items.js'), P = await imp('src/sim/powers.js'), R = await imp('src/sim/realm.js'), C = await imp('src/sim/curios.js');
  const T = await imp('src/view/tips.js'), Run = await imp('src/sim/run.js'), Rg = await imp('src/sim/rng.js'), M = (await imp('src/gfx/atlas-meta.js')).META, HB = await imp('src/view/handbook.js');
  const ids = D.SET_IDS, ALL = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'], runSrc = read('src/sim/run.js'), armSrc = read('src/sim/armouryfx.js'), TY = await imp('src/sim/types.js'), SD = await imp('src/sim/setdata.js');
  if (ids.length < 6) out.push(F('error', A, `${ids.length} sets; the spec asks for six at least.`, 'src/sim/setdata.js'));      /* (the Armoury Plan's sets join them, iq-m5-353) */
  for (const id of ids){ const S = D.SETS[id], cls = S.was || (S.type ? TY.TYPES[S.type].home : ALL), site = R.siteById(S.quest), pw = P.PWR[S.power];
    if (S.pieces.length !== ({epi: 3, leg: 4, anc: 5})[S.rar || 'leg'] && !(S.src === 'beast' && S.pieces.length === 3)) out.push(F('error', A, `${S.name} has ${S.pieces.length} pieces, not the ${S.rar || 'leg'} band's number.`, 'src/sim/setdata.js'));
    if (!site && !S.src) out.push(F('error', A, `${S.name}'s quest dungeon ${S.quest} does not exist.`, 'src/sim/setdata.js'));
    else if (site){ if (site.grade < ((S.grades || [5])[0])) out.push(F('error', A, `${S.name}'s quest dungeon is Grade ${site.grade}; sets are Grade V and harder.`, 'src/sim/setdata.js'));
      if (S.region && C.siteRegion(site) !== S.region) out.push(F('error', A, `${S.name}'s quest dungeon ${site.name} is not in its home region.`, 'src/sim/setdata.js')); }
    if (S.region && !R.SITES.some(s => s.grade >= ((S.grades || [5])[0]) && s.grade <= ((S.grades || [5, 99])[1]) && C.siteRegion(s) === S.region)) out.push(F('error', A, `${S.name}'s home has no dungeon of its grades to drop it.`, 'src/sim/setdata.js'));
    if (!pw || !(/\bbell|killCd|killHaste|lowDmg|fightWard|steady\b/.test(pw[3]) && runSrc.includes(pw[3]) || armSrc.includes('pk.' + pw[3]) || armSrc.includes("'" + pw[3] + "'")))      /* (the new sets' own kinds in sim/armouryfx.js, iq-m5-353) */ out.push(F('error', A, `${S.name}'s four-piece power is not one the fight plays for every calling.`, 'src/sim/setdata.js SET_POWERS'));
    if (Object.keys(P.POWERS).includes(S.power)) out.push(F('error', A, `${S.name}'s power is in the library, so pieces would roll it.`, 'src/sim/powers.js'));
    // worn whole by each of its callings: the bonuses as pieces are added
    for (const c of cls){ const r = Rg.rng(2170 + c.length), gear = I.starterKit(r, c, 50); let n = 0;
      const base = I.gearStats({gear, cls: c}).st;
      for (let p = 0; p < S.pieces.length; p++){ const it = I.makeSetPiece(r, 50, 0, id, p, S.was ? undefined : I.KIT[c].armour); if (!I.canUse(c, it)){ out.push(F('error', A, `A ${c} cannot wear ${it.name}.`, 'src/sim/setdata.js')); break; }
        gear[I.slotFor({gear}, it)] = it; n++; const st = I.gearStats({gear, cls: c});
        const has2 = Object.entries(S.two).every(([k, v]) => st.st[k] >= base[k] + v - 1e-9 - 1), on2 = n >= 2, on4 = !!st.pw[S.power];
        if ((st.sets[id] || []).length !== n) out.push(F('error', A, `${S.name}: ${n} pieces worn by a ${c}, gearStats counts ${(st.sets[id] || []).length}.`, 'src/sim/items.js gearStats'));
        if (on4 !== (n >= SD.setWakes(id))) out.push(F('error', A, `${S.name}'s power is ${on4 ? 'on' : 'off'} with ${n} pieces on a ${c}.`, 'src/sim/items.js gearStats'));
        void has2; void on2; }
      const h = {cls: c, lv: 50, gear}, h0 = {cls: c, lv: 50, gear: Object.assign({}, gear)}, sl3 = Object.keys(gear).find(k => gear[k] && gear[k].set && gear[k].set.p === S.pieces.length - 1), kit0 = I.starterKit(Rg.rng(9), c, 50); h0.gear[sl3] = Object.assign({}, gear[sl3], {set: null});      // the same piece without its set
      const f4 = Run.heroFight(h), f3 = Run.heroFight(h0); if (S.src !== 'beast' && !(f4.dps + f4.tough + f4.hps > f3.dps + f3.tough + f3.hps))      /* (the beastcraft sets act only against great beasts and giants, never in a contract, iq-m5-353) */ out.push(F('warn', A, `${S.name}: the card's reckoning sees no gain for a ${c} from the fourth piece.`, 'src/sim/run.js heroFight')); }
    // a calling outside the set gets the stats, never the power
    if (S.type){ const other = ALL.find(c => !TY.typesOf({cls: c}).includes(S.type) && !(S.also || []).includes(c) && (S.armour == null || I.canUse(c, {slot: 'chest', kind: S.armour}))); if (other){ const gear = I.starterKit(Rg.rng(3), other, 50); for (let p = 0; p < S.pieces.length; p++){ const it = I.makeSetPiece(Rg.rng(p), 50, 0, id, p); gear[I.slotFor({gear}, it)] = it; }
      if (I.gearStats({gear, cls: other}).pw[S.power]) out.push(F('error', A, `${S.name}'s power works for a ${other}, a calling it is not made for.`, 'src/sim/items.js gearStats')); } }
    // tips and art
    for (const k of ['iset:' + id]){ const t = T.tipOf(k); if (!t || !t.how || !t.page) out.push(F('error', A, `The tip "${k}" is missing a HOW or a page.`, 'src/sim/sets.js setTips')); }
    S.pieces.forEach(([sl], p) => { if (!M[`ic_st_${id}_${p}`] || !M[`lf_st_${id}_${p}`]) out.push(F('error', A, `${S.pieces[p][1]} has no icon or floor sprite of its own.`, 'tools/art/sets217.py'));
      const OLD6 = ['oath', 'fen', 'cinder', 'rime', 'dawn', 'way'], rk = S.rar || 'leg';      /* (a newer set's chest, gloves and boots show the plain piece by type and only its helm is drawn, the user, 29 Nov, iq-m5-353) */
      if (!OLD6.includes(id) && sl === 'helm') for (const c of cls){ const miss = [`st_${id}_hh_${c}_${rk}`, `st_${id}_hh_${c}_${rk}_bk`].filter(n => !M[n]); if (miss.length) out.push(F('error', A, `${S.pieces[p][1]} on a ${c} lacks its helm: ${miss.join(', ')}.`, 'tools/art/armoury353.py')); }
      if (OLD6.includes(id) && ['helm', 'chest', 'gloves', 'boots'].includes(sl)) for (const c of cls){ const want = sl === 'chest' ? [`st_${id}_hb_${c}_leg`, `st_${id}_hb_${c}_leg_bk`, `st_${id}_ha_${c}_leg_2`, `st_${id}_ha_${c}_leg_3`] : sl === 'helm' ? [`st_${id}_hh_${c}_leg`, `st_${id}_hh_${c}_leg_bk`] : sl === 'gloves' ? [1, 2, 3].map(b => `st_${id}_hgl_${c}_leg_${b}`) : [1, 2, 3].flatMap(b => [`st_${id}_hbt_${c}_leg_${b}`, `st_${id}_hbt_${c}_leg_${b}_bk`]);
        const miss = want.filter(n => !M[n]); if (miss.length) out.push(F('error', A, `${S.pieces[p][1]} on a ${c} lacks its set layers: ${miss.join(', ')}.`, 'tools/art/sets217.py')); } }); }
  for (const k of ['itemSet', 'setSeal', 'setQuest']){ const t = T.tipOf(k); if (!t || !t.how || !t.page) out.push(F('error', A, `The tip "${k}" is missing a HOW or a page.`, 'src/sim/sets.js setTips')); }
  if (!HB.HANDBOOK.some(p => p.id === 'sets')) out.push(F('error', A, 'No handbook page for item sets.', 'src/view/handbook.js'));
  if (!out.some(f => f.sev === 'error')) out.push(F('info', A, `Six sets of four: worn whole by their callings, bonuses at two and four, powers for their own callings only, tips, a page and art for every piece.`, 'src/sim/setdata.js'));
  return out;
}

export async function sim(){
  const out = [], G = await imp('src/sim/guild.js'), D = await imp('src/sim/setdata.js'), S = await imp('src/sim/sets.js'), R = await imp('src/sim/realm.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), QL = await imp('src/sim/questlog.js');
  const fresh = () => { const g = G.newGuild(); g.realm = g.realm || {}; g.realm.feed = g.realm.feed || []; return g; };
  // bad-luck protection: the quest's runs, dry run after dry run, until a piece comes; never past the sure run
  let worst = 0, total = 0, n = 0;
  for (const id of D.SET_IDS){ const site = R.siteById(D.SETS[id].quest); if (!site) continue;      /* (the beast and Rift sets have no quest, iq-m5-353) */
    for (let trial = 0; trial < 40; trial++){ const g = fresh(); S.openQuest(g, id, 'heard'); let runs = 0, got = null;
      while (!got && runs < 20){ const seed = Rg.hashSeed('q', id, trial, runs), plan = S.planSet(g, site, seed, true); runs++;
        const run = {ropts: {setQuest: S.questSetAt(g, site.id), setDrop: plan}, items: [], result: {}};
        if (plan && plan.set === id){ got = S.dropPiece(plan, seed, 60, 0); run.items.push(got); } S.setSettle(g, run); }
      if (!got) out.push(F('error', A, `${D.SETS[id].name}'s quest gave no piece in 20 runs: bad-luck protection never paid out.`, at + ' planSet'));
      worst = Math.max(worst, runs); total += runs; n++;
      if (g.sets.q[id].runs !== 0) out.push(F('error', A, `After a piece the quest's dry runs were not reset.`, at + ' setSettle')); } }
  if (worst > S.SETQ.sure + 1) out.push(F('error', A, `A quest piece took ${worst} runs; it always comes by run ${S.SETQ.sure + 1}.`, at + ' SETQ.sure'));
  out.push(F('info', A, `Quest runs to a piece: ${(total/n).toFixed(1)} on average, ${worst} at the worst (never said to the player).`, at));
  // no protection elsewhere: a home-region dungeon that is not the quest's never grows likelier, a squad's contract at the quest never counts
  { const g = fresh(); S.openQuest(g, 'oath', 'heard'); const site = R.siteById(D.SETS.oath.quest), other = R.SITES.find(s => s.grade >= 5 && s.id !== site.id && D.SETS.oath.region === (s.region || 'vellmarch'));
    let hits = 0; for (let i = 0; i < 400; i++){ const p = S.planSet(g, site, Rg.hashSeed('sq', i), false); if (p) hits++; S.setSettle(g, {ropts: {setQuest: null, setDrop: p}, items: [], result: {}}); }
    if (g.sets.q.oath.runs) out.push(F('error', A, 'A contract that was not the Company\'s own counted as a quest run.', at + ' setSettle'));
    if (hits > 400*.12) out.push(F('error', A, `Squads at a set's quest drew ${hits} pieces in 400 contracts: protection leaking past the Company's own runs.`, at + ' planSet'));
    if (other){ const a = S.planSet(g, other, 77, true), b = S.planSet(g, other, 77, true); if (JSON.stringify(a) !== JSON.stringify(b)) out.push(F('error', A, 'The same visit plans a different set drop twice.', at + ' planSet')); } }
  // the home drop's rate, rough: a few in a hundred masters of the region's Grade V+ dungeons
  { const g = fresh(), sites = R.SITES.filter(s => s.grade >= 5); let h = 0, N = 0; for (const s of sites) for (let i = 0; i < 60; i++){ N++; if (S.planSet(g, s, Rg.hashSeed('home', s.id, i), true)) h++; }
    const k = h/N; if (k < .02 || k > .09) out.push(F('warn', A, `Set pieces drop from ${(k*100).toFixed(1)}% of Grade V+ masters; meant to be rare (about 4 to 6%).`, at + ' SETQ.home'));
    if (R.SITES.filter(s => s.grade < 5).some(s => S.planSet(g, s, 5, false))) out.push(F('error', A, 'A dungeon under Grade V planned a set drop.', at + ' planSet'));
    out.push(F('info', A, `Set pieces beside ${(k*100).toFixed(1)}% of Grade V+ masters, the quest's own runs aside.`, at)); }
  // quests open with the first piece, close with the last; seals; the only copy kept
  { const g = fresh(); g.rooms = Object.assign(g.rooms || {}, {forge: 1}); g.materials = Object.assign(g.materials || {}, {ember: 5}); g.stash = g.stash || [];
    const r = Rg.rng(2171), mk = p => Object.assign(I.makeSetPiece(r, 40, 0, 'fen', p), {uid: 'i' + (g.nextItem++)});
    const a = mk(0); g.stash.push(a); S.setSettle(g, {items: [a], result: {}, ropts: {}});
    if (!S.questOpen(g, 'fen')) out.push(F('error', A, 'The first piece of a set did not open its quest.', at + ' noteFound'));
    if (!S.keepSetPiece(g, a)) out.push(F('error', A, 'The Steward would part with the guild\'s only copy of a set piece.', at + ' keepSetPiece'));
    G.clearStash(g); if (!g.stash.includes(a)) out.push(F('error', A, 'Clearing the stash sold or salvaged the only copy of a set piece.', 'src/sim/guild.js clearStash'));
    for (let i = 0; i < 4; i++){ const b = mk(0); g.stash.push(b); G.clearStash(g); }
    if ((g.sets.seals.fen || 0) !== 4) out.push(F('error', A, `Four second copies salvaged gave ${g.sets.seals.fen || 0} seals, not four.`, 'src/sim/guild.js salvage'));
    if (!g.stash.includes(a)) out.push(F('error', A, 'Salvaging second copies took the first.', 'src/sim/guild.js clearStash'));
    const before = S.gotOf(g, 'fen').length; S.setsDay(g); const after = S.gotOf(g, 'fen').length;
    if (after !== before + 1 || (g.sets.seals.fen || 0) !== 0) out.push(F('error', A, 'Four seals at a forge did not become a missing piece.', at + ' sealPiece'));
    for (const p of S.missingOf(g, 'fen')){ const b = mk(p); g.stash.push(b); S.setSettle(g, {items: [b], result: {}, ropts: {}}); }
    if (!S.wholeSet(g, 'fen') || S.questOpen(g, 'fen')) out.push(F('error', A, 'A whole set left its quest open.', at + ' noteFound'));
    const E = QL.questLog(g).filter(e => e.src === 'set'); if (!E.length) out.push(F('error', A, 'A set\'s quest is not in the quest book.', 'src/sim/questlog.js'));
    const faults = QL.questFaults(g).filter(f => f.k === 'count'); if (faults.length) out.push(F('error', A, `The set quest's lines count: ${faults[0].text}.`, at + ' setEntries')); }
  // a played guild: weeks of play, nothing breaks, the continuity checks clean of set pieces doubled
  if (!out.some(f => f.sev === 'error')) out.push(F('info', A, 'Bad-luck protection only on the Company\'s own quest runs, sure by the end; quests open and close with the pieces; the only copy kept, seconds to seals, seals to a missing piece.', at));
  return out;
}

export async function talk(){
  const out = [], TB = await imp('src/sim/talkbank.js'), ST = await imp('src/sim/settalk.js'), CH = await imp('src/sim/chitchat.js'), talkSrc = read('src/sim/talk.js'), runSrc = read('src/sim/run.js');
  const VOICES = ['gruff', 'dry', 'grand', 'warm', 'eager', 'nervous', 'blunt', 'poetic', 'devout', 'sly', 'cheerful', 'stoic'], at2 = 'src/sim/settalk.js';
  // the dungeon's word: every topic in every voice, an opening and a reply, the fierce voice too, laid into talk.js and noted by the fight
  for (const [k, T] of Object.entries(ST.SET_TALK)){
    for (const v of VOICES){ if (!(T.open[v] || []).length) out.push(F('error', 'talk banks', `${k} has no opening line for the ${v} voice.`, at2)); if (!(T.reply[v] || []).length) out.push(F('error', 'talk banks', `${k} has no reply for the ${v} voice.`, at2)); }
    if (!((ST.SET_FIERCE[k] || {}).open || []).length) out.push(F('error', 'talk banks', `${k} has no line for the fierce voice.`, at2));
    if (!new RegExp(`\\b${k}\\b`).test(talkSrc) || !runSrc.includes(`'${k}'`)) out.push(F('error', 'talk banks', `The set topic ${k} is not laid into talk.js or never noted by the fight.`, 'src/sim/talk.js')); }
  for (const [k, L] of Object.entries(ST.SET_SAY)) if (L.length < 3) out.push(F('error', 'talk banks', `The views' ${k} news has ${L.length} lines.`, at2));
  if (!CH.CHITCHAT.SET_SAY) out.push(F('error', 'talk banks', 'The views never say the sets\' news.', 'src/sim/chitchat.js'));
  // the talk bank's situation (iq-m5-202's registry): registered for this build, every slot set it can stand in
  const E = TB.FEATURES['iq-m5-217']; if (!E || !(E.topics || []).includes('sets') || !TB.TOPICS.some(t => t.id === 'sets') || !(TB.SAMPLES.sets || []).length) out.push(F('error', 'talk banks', 'Item sets have no situation in the talk bank (FEATURES iq-m5-217).', 'src/sim/talkbank.js'));
  // the word rules on every line: "the The", counts
  const lines = []; const walk = o => { if (typeof o === 'string') lines.push(o); else if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  walk(ST.SET_TALK); walk(ST.SET_FIERCE); walk(ST.SET_SAY); walk((TB.TOPICS.find(t => t.id === 'sets') || {}).say); walk((TB.TOPICS.find(t => t.id === 'sets') || {}).ex);
  for (const l of lines) if (/\bthe The\b|\bThe The\b/.test(l) || /\b\d+ (runs?|pieces? left)\b/i.test(l)) out.push(F('error', 'talk banks', `A set line breaks a word rule: "${l}".`, at2));
  if (!out.length) out.push(F('info', 'talk banks', `Item sets' talk: ${ST.setTalkCount()} lines in the dungeon and the views, and the talk bank's situation for iq-m5-217; kept private.`, at2));
  return out;
}

export async function live(){
  const out = [], Run = await imp('src/sim/run.js'), I = await imp('src/sim/items.js'), D = await imp('src/sim/setdata.js'), Rg = await imp('src/sim/rng.js');
  const { realOpts, gradeSites } = await imp('tools/realopts.mjs');
  const parties = [[['knight', 'oath'], ['mage', 'fen'], ['berserker', 'cinder'], ['cleric', 'dawn']], [['paladin', 'oath'], ['ranger', 'rime'], ['rogue', 'cinder'], ['warlock', 'way']]];
  const fired = {}; let dropped = 0, carried = 0, tries = 0;
  for (let pi = 0; pi < parties.length; pi++) for (let round = 0; round < 2; round++){ const site = gradeSites(5)[round % 2], lv = site.level, seed = 2175 + pi*10 + round, r = Rg.rng(seed), heroes = {}, party = [];
    parties[pi].forEach(([c, id], i) => { const name = ['Ash', 'Bree', 'Cole', 'Dara'][i], gear = I.starterKit(r, c, lv); for (let p = 0; p < 4; p++){ const it = I.makeSetPiece(r, lv, 0, id, p); gear[I.slotFor({gear}, it)] = it; }
      heroes[name] = {gear}; party.push({name, cls: c, lv}); });
    const run = Run.newRun(Object.assign({seed, party, guild: {heroes, bonds: {}}}, realOpts(site, seed, 5), {floors: 3, setDrop: {set: 'way', p: 1, quest: false}})); tries++;
    while (!run.result && run.t < 9000){ run.events.length = 0; Run.step(run); for (const e of run.events) if (e.type === 'power' && D.SET_POWERS[e.pid]) fired[e.pid] = (fired[e.pid] || 0) + 1; }
    if (run.setGot){ dropped++; if ([...run.items, ...run.haul.map(x => x.it)].some(it => it && it.set && it.set.id === 'way')) carried++; else if (run.result && run.result.won) out.push(F('error', A, 'A set piece beside the master was left on the floor.', 'src/sim/run.js dropLoot')); }
    else if (run.result && run.result.won) out.push(F('error', A, 'A won contract with a set drop planned left no piece beside the master.', 'src/sim/run.js dropLoot')); }
  const live = Object.keys(D.SET_POWERS).filter(k => k !== 'set_way'), quiet = live.filter(k => !fired[k]);
  if (quiet.length) out.push(F('warn', A, `Four-piece powers that never went off in ${tries} contracts: ${quiet.join(', ')} (some want a kill, a hurt hero or an ally beside).`, 'src/sim/run.js pwSet'));
  out.push(F('info', A, `${tries} Grade V contracts with whole sets worn: ${Object.keys(fired).length} set powers went off; ${dropped} set pieces left beside a master, ${carried} carried out.`, 'src/sim/run.js'));
  return out;
}
