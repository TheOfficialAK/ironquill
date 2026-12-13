// Quest dungeons (iq-m5-058), the policing's pass:
//   data   every story step and town quest that leads into a quest dungeon is whole: a kind that exists, a lasting site
//          (a sealed part) or a short-lived one's look, its person's name, role and home (an escort's home the place the
//          quest's step before sends the Company, so they join it there and never appear from nowhere), a cell or a
//          work that is drawn and staged, a named foe's family and words, a stolen thing's owner; a lair's master the
//          monster builder's own (never a regular monster made bigger); the words plain (no dice jargon, no counts of
//          rooms or steps, British spelling, the font's letters); every kind, the captive, the escort and the cache
//          with a tip and a HOW, and the handbook's page
//   sim    guilds played for weeks: every quest dungeon reachable (its site stands and is charted while it is open, at
//          the Company's band), the people in them never anywhere without travelling (the continuity engine's own
//          check, sim/questdungeons.js qdFaults), a short-lived one gone once its quest is done, the journal never
//          counting
//   live   each kind played on real contracts across grades: every one finishes (never a dead end), the aim is reached
//          (never missed for want of a way), the captive or escort never jumps (they walk, or are carried), and no
//          chronicle line counts rooms or steps
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
const imp = p => import(new URL('../../' + p, import.meta.url));
const AMERICAN = /\b(armor|honor|colors?|favor|gray|neighbor|theater|defense|traveler|center)\b/;
const COUNTS = /\b\d+\s*(of|\/)\s*\d+\s*(rooms?|steps?)\b|\brooms? (left|to go|remain)|\bhow many rooms\b|\bstep \d+\b/i;
const word = (out, at, k, s) => { const v = String(s || '');
  if (/\bnatural (20|1)\b|\bDC ?\d|\bd20\b|saving throw|perception check/i.test(v)) out.push(F('error', 'quests', `${k} uses dice jargon: "${v.slice(0, 80)}"`, at));
  if (COUNTS.test(v)) out.push(F('error', 'quests', `${k} counts rooms or steps: "${v.slice(0, 80)}"`, at));
  if (AMERICAN.test(v)) out.push(F('warn', 'quests', `${k} uses American spelling: "${v.slice(0, 80)}"`, at));
  if (/[^\x20-\x7e]/.test(v)) out.push(F('error', 'quests', `${k} has a letter the font may lack: "${v.slice(0, 60)}"`, at)); };

export async function data(){
  const out = [], Q = await imp('src/sim/questdungeons.js'), A = await imp('src/sim/arcs.js'), RL = await imp('src/sim/realm.js'), W = await imp('src/sim/world.js'), M = await imp('src/sim/monsters.js'), H = await imp('src/sim/houses.js'), L = await imp('src/sim/life.js'), T = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  const at = 'src/sim/arcs.js'; let n = 0; const kinds = new Set();
  for (const a of A.ARCS) a.steps.forEach((s, i) => { if (!s.qd) return; n++; const q = s.qd, where = `"${a.title}", ${s.site}`; kinds.add(q.kind);
    if (!Q.QD_KINDS[q.kind]) return out.push(F('error', 'quests', `${where}: a quest dungeon of a kind nothing plays ("${q.kind}").`, at));
    const site = RL.siteById(s.site); if (!site || site.dyn) out.push(F('error', 'quests', `${where}: its sealed part must be in a lasting site.`, at));
    if (q.kind === 'lair'){ if (!q.boss || !q.boss.name || !M.FAMILIES[q.boss.fam]) out.push(F('error', 'quests', `${where}: a named foe needs a name and a family the monster builder knows.`, at));
      else { const sp = Q.lairBoss(site, {src: 'arc:' + a.id, boss: q.boss}); if (!sp || !sp.layers || !sp.layers.length) out.push(F('error', 'quests', `${where}: the monster builder made no master for ${q.boss.name}.`, at)); else if (sp.name !== q.boss.name) out.push(F('error', 'quests', `${where}: the master is not called ${q.boss.name}.`, at)); word(out, at, `${where} words`, q.boss.say); } }
    if (q.kind === 'rescue' || q.kind === 'escort'){ const p = q.npc || {};
      if (!p.name || !p.role || !W.placeById(p.home)) out.push(F('error', 'quests', `${where}: the person needs a name, a role and a home that is a place.`, at));
      if (q.kind === 'rescue' && !Q.CELLS[p.cell]) out.push(F('error', 'quests', `${where}: a captive held in "${p.cell}", which is not drawn.`, at));
      if (q.kind === 'escort'){ if (!Q.DOES[p.does]) out.push(F('error', 'quests', `${where}: an escort who does "${p.does}", which is not staged.`, at));
        const prev = a.steps[i - 1]; if (!prev || prev.k !== 'visit' || prev.place !== p.home) out.push(F('error', 'quests', `${where}: ${p.name}'s step before is not a visit to ${p.home}, so they would have to come to the Company from nowhere.`, at)); }
      word(out, at, `${where} role`, p.role); }
    if (q.kind === 'relic'){ const X = q.relic || {}; if (!X.name || !/^the /.test(X.name)) out.push(F('error', 'quests', `${where}: a stolen keepsake's name should start with "the" (it is said mid-sentence).`, at));
      if (X.owner && X.owner.house && !H.HOUSES[X.owner.house]) out.push(F('error', 'quests', `${where}: owned by a house that does not exist.`, at)); }
    word(out, at, `${where} step`, s.text); word(out, at, `${where} done`, s.done); });
  for (const k of Object.keys(Q.QD_KINDS)) if (!kinds.has(k) && !Object.values(L.QUESTS).some(q => q.qd === k)) out.push(F('warn', 'quests', `No quest leads into a dungeon of the kind "${k}".`, at));
  for (const [k, q] of Object.entries(L.QUESTS)) if (q.qd){ if (!Q.QD_KINDS[q.qd]) out.push(F('error', 'quests', `The town quest "${k}" leads into a kind nothing plays.`, 'src/sim/life.js')); word(out, 'src/sim/life.js', `town quest "${k}"`, q.line()); }
  // every kind and person has its tip with a HOW, and the handbook its page
  for (const key of [...Object.keys(Q.QD_KINDS).map(k => 'questdungeon:' + k), 'questdungeon', 'captive', 'escort', 'thieves cache']){ const t = T.tipOf(key);
    if (!t || !t.how) out.push(F('error', 'quests', `The tip "${key}" is missing or has no HOW.`, 'src/sim/questdungeons.js')); else for (const f of ['what', 'forWhat', 'how']) word(out, 'src/sim/questdungeons.js', `tip "${key}" ${f}`, t[f]); }
  if (!HB.pageById('questdungeons')) out.push(F('error', 'quests', 'The handbook has no page for quest dungeons.', 'src/view/handbook.js'));
  out.push(F('info', 'quests', `Story steps into quest dungeons: ${n} (${[...kinds].join(', ')}); town quests: ${Object.values(L.QUESTS).filter(q => q.qd).length}.`, at));
  return out;
}

/* guilds played for weeks (the continuity tool's loop, as the game runs while you are away) */
export async function sim(o){
  const out = [], days = (o && o.days) || 30, guilds = (o && o.guilds) || 2, at = 'src/sim/questdungeons.js';
  const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), TR = await imp('src/sim/trip.js'), RL = await imp('src/sim/realm.js'), AW = await imp('src/sim/away.js'), TW = await imp('src/sim/town.js');
  const RV = await imp('src/sim/rivals.js'), LF = await imp('src/sim/life.js'), CH = await imp('src/sim/changes.js'), VA = await imp('src/sim/vault.js'), FO = await imp('src/sim/forge.js'), SW = await imp('src/sim/steward.js'), HO = await imp('src/sim/houses.js'), CU = await imp('src/sim/cult.js');
  const NM = await imp('src/sim/names.js'), CO = await imp('src/sim/company.js'), SQ = await imp('src/sim/squads.js'), RE = await imp('src/sim/relics.js'), CA = await imp('src/sim/camps.js'), CT = await imp('src/sim/continuity.js'), QD = await imp('src/sim/questdungeons.js'), AR = await imp('src/sim/arcs.js');
  let opened = 0, done = 0, home = 0, kinds = {};
  for (let k = 0; k < guilds; k++){
    const g = G.newGuild(); g.realm.seed = 4200 + k*7907; const know = {}; let prev = null;
    g.charter = Object.assign({}, g.charter || {}, {temperament: 'Bold'});      // the Steward takes every quest
    const step = secs => {
      H.tickHall(g, secs, CO.awayNames(g));
      const day = RL.dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; RL.realmDay(g); TW.townDay(g); VA.vaultDay(g); FO.forgeDay(g); HO.housesDay(g); CU.cultDay(g); CH.worldDay(g); SW.stewardDay(g); }
      const hr = Math.floor(g.clock / RL.HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
      for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; CO.fixCompany(g); RE.fixRelics(g); RE.seedRivalRelics(g); SQ.squadsHour(g, know); LF.lifeHour(g); CA.basesHour(g); RV.rivalsHour(g); RV.wallHour(g); VA.raidHour(g, g.realm.lastHour, CO.awayNames(g)); HO.housesHour(g, CO.awayNames(g));
        for (const f of QD.qdFaults(g, prev && prev.qd)) out.push(F('error', 'quests', `Guild ${k}, day ${RL.dayNo(g)}: ${f}.`, at)); prev = CT.snapshot(g); }
      NM.nameRivals(g);
      for (let i = 0; i < 4; i++){ const r = TR.tripStep(g); if (!r) break;
        if (r === 'delve'){ const T = g.realm.trip, site = RL.siteById(T.site), opts = TR.contractOpts(g, site), gs = G.startOf(g, site, T.party); const S = AW.resolveContract(gs, opts, T.seed, know); S.ropts = opts; H.tickHall(g, S.t, T.party); G.settle(g, S); TR.tripBack(g); } } };
    for (let t = 0; t < days*RL.DAY; t += RL.HOUR){ step(RL.HOUR);
      for (const q of ((g.realm.qd || {}).list || [])){ if (q.state !== 'open') continue; const s = RL.siteById(q.site), st = g.realm.sites[q.site];
        if (!s || s.gone || q.sealed) continue; if (!st || st.state !== 'charted') out.push(F('error', 'quests', `Guild ${k}: the quest dungeon for "${q.title}" (${s.name}) is open but not on the map.`, at)); }
      const J = AR.journal(g); for (const j of J.open) if (COUNTS.test(j.now)) out.push(F('error', 'quests', `The journal counts: "${j.now}"`, 'src/sim/arcs.js')); }
    const L = (g.realm.qd || {}).list || []; opened += L.length; done += L.filter(q => q.state === 'done').length; home += L.filter(q => q.npc && q.npc.at === 'safe').length; for (const q of L) kinds[q.kind] = (kinds[q.kind] || 0) + 1;
    // levels: a quest dungeon sits at the Company's band (its arc's gate)
    for (const q of L){ const s = RL.siteById(q.site); if (!s || q.sealed) continue; const lv = Math.max(...((g.company || {}).members || []).filter(n => g.heroes[n]).map(n => g.heroes[n].lv || 1)); if (s.level > lv + 8) out.push(F('warn', 'quests', `Guild ${k}: ${s.name} (level ${s.level}) opened for "${q.title}" well past the Company (${lv}).`, at)); } }
  if (!opened) out.push(setupFail('quests', `No quest dungeon opened in ${guilds} guilds over ${days} days.`, at));
  out.push(F('info', 'quests', `Quest dungeons in ${guilds} guilds over ${days} days: ${opened} opened (${Object.entries(kinds).map(([a, b]) => `${a} ${b}`).join(', ')}), ${done} done, ${home} people home again.`, at));
  return out;
}

/* each kind played on real contracts */
export async function live(o){
  const out = [], R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), QT = await imp('tools/questtest.mjs'), at = 'src/sim/questrun.js', n = (o && o.n) || 2;
  let runs = 0, met = 0;
  for (const gr of (o && o.grades) || [1, 3, 5, 8]){ const site = RL.SITES.filter(q => q.grade === gr && !q.dyn)[1];
    for (const kind of (o && o.kinds) || ['lair', 'rescue', 'escort', 'relic']) for (let s = 1; s <= n; s++){
      const run = QT.questRun(site, kind, 100 + s); let last = null, jumps = 0;
      while (!run.result && run.t < 15000){ R.step(run); const C = run.qnpc;      /* (seven big floors at grade 8 take their time: the rescue and lair at Oswin's Tomb seed 102 end at 13,612 and 13,809 s, iq-m5-406) */
        if (C){ if (last && last.id === C.id && !C.downed && !last.downed && Math.hypot(C.x - last.x, C.y - last.y) > 1.2 && run.floorIdx === last.f) jumps++; last = {id: C.id, x: C.x, y: C.y, downed: C.downed, f: run.floorIdx}; }
        if (run.tick % 400 === 0) for (const l of run.log.slice(-8)) if (COUNTS.test(l.text)) out.push(F('error', 'quests', `The chronicle counts: "${l.text}"`, at)); }
      runs++; const Qr = run.result && run.result.quest;
      if (!run.result) out.push(F('error', 'quests', `A grade ${gr} ${kind} contract never finished (seed ${100 + s}): a dead end.`, at));
      else { if (Qr && Qr.done) met++;      // (missed because the escort went down is a fair fail: carried out, the quest goes on)
 if (Qr && Qr.missed && !Qr.down) out.push(F('warn', 'quests', `A grade ${gr} ${kind} contract could not reach the quest's aim (seed ${100 + s}).`, at)); }
      if (jumps) out.push(F('error', 'quests', `In a grade ${gr} ${kind} contract the ${kind === 'rescue' ? 'captive' : 'escort'} jumped ${jumps} times instead of walking.`, at)); } }
  out.push(F('info', 'quests', `Quest contracts played: ${runs}; the aim met in ${met}.`, at));
  return out;
}
