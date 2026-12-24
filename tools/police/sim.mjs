// Simulation checks: guilds are played for weeks exactly as time away plays them, and after every in-game hour the
// guild is held to what must always be true: numbers are numbers, gold and wounds follow the rules, the people named
// in the feed exist, the journey makes sense, the continuity engine finds no breaks.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

/* a line the player reads: leftovers of the machinery, or plain slips */
export function lineFaults(text){
  const t = String(text), out = [];
  if (/\{[A-Za-z]+\}|\$\{/.test(t)) out.push('an unfilled placeholder');
  if (/\bundefined\b|\bNaN\b|\bnull\b|\[object /.test(t)) out.push('a program value (undefined/NaN/null)');
  if (/(^|[^.][.!?] )[a-z]/.test(t) && !/^[a-z]+:\/\//.test(t)) out.push('a sentence starting in lower case');      // "Easy... nobody move" is a pause, not a new sentence
  if (/(^| )i( |'|$)/.test(t)) out.push('a lower-case "i"');
  if (/\s[,.!?]/.test(t.replace(/\.\.\./g, ''))) out.push('a space before punctuation');
  if (/ {2,}/.test(t.replace(/  ·  /g, ''))) out.push('a double space');
  if (/\b(Day|DAY) \d+\b|\bon day \d+\b/.test(t)) out.push('a day number ("Day N") where the calendar\'s date belongs');      // the realm's calendar (31 Oct)
  if (/\b(\w+) \1\b/i.test(t) && !/\b(ha|heh|ho|no|go|very|so|again|tap|knock|hee|aye|yes|well|hm|on|very|bye|now|run|back|enough|that|had|mine)\b \1/i.test(t)) out.push('a doubled word');
  return out; }

/* a fresh guild played hour by hour exactly as time away plays it: {g, advance(secs), M} (M: modules) */
export async function player(seed){
  const M = {}; for (const [k, f] of Object.entries({G: 'guild', H: 'hall', Tr: 'trip', Re: 'realm', Aw: 'away', To: 'town', Ri: 'rivals', Li: 'life', Ch: 'changes', Va: 'vault', Fo: 'forge', Ho: 'houses', Cu: 'cult', Na: 'names', Co: 'company', Sq: 'squads', Rl: 'relics', Ct: 'continuity', It: 'items', A: 'arcs', St: 'steward', Ba: 'camps'})) M[k] = await imp(`src/sim/${f}.js`);
  const {G, H, Tr, Re, Aw, To, Ri, Li, Ch, Va, Fo, Ho, Cu, Na, Co, Sq, Rl, Ct, St, Ba} = M, { HOUR, dayNo, siteById } = Re;
  const g = G.newGuild(); g.realm.seed = seed; const know = {}, hooks = {delve: [], settled: []};
  const advance = secs => {
    H.tickHall(g, secs, Co.awayNames(g));
    const day = dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; Re.realmDay(g); To.townDay(g); Va.vaultDay(g); Fo.forgeDay(g); Ho.housesDay(g); Cu.cultDay(g); Ch.worldDay(g); St.stewardDay(g); }
    const hr = Math.floor(g.clock / HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
    for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; Co.fixCompany(g); Rl.fixRelics(g); Rl.seedRivalRelics(g); Sq.squadsHour(g, know); Li.lifeHour(g); Ch.postHour(g, it => G.addToStash(g, it)); Ba.basesHour(g);
      Ri.rivalsHour(g); Ri.wallHour(g); Va.raidHour(g, g.realm.lastHour, Co.awayNames(g)); Ho.housesHour(g, Co.awayNames(g)); }
    Na.nameRivals(g);
    if (g.realm.request && g.clock > g.realm.request.until) Ri.answerRequest(g, Ri.charterAnswer(g), it => G.addToStash(g, it), () => null);
    for (let i = 0; i < 4; i++){ const r = Tr.tripStep(g); if (!r) break;
      if (r === 'delve'){ const T = g.realm.trip, site = siteById(T.site), o = Tr.contractOpts(g, site), gs = G.startOf(g, site, T.party);
        for (const f of hooks.delve) f(T);
        const S = Aw.resolveContract(gs, o, T.seed, know); if (hooks.fits && !hooks.fits(S)) break;      // (time away: a contract longer than what is left waits at its door, src/sim/awaytime.js fitsAway)
          S.ropts = o; H.tickHall(g, S.t, T.party); G.settle(g, S); for (const f of hooks.settled) f(S); Tr.tripBack(g); } } };
  return {g, advance, M, hooks, know}; }      /* (know: what the squads and the summary model remember, kept with the guild when a long road is played in parts, tools/police/relics.mjs) */

export async function guilds(opts){
  const N = opts.guilds || 4, DAYS = opts.days || 30, out = [];
  const [G, H, Tr, Re, Aw, To, Ri, Li, Ch, Va, Fo, Ho, Cu, Na, Co, Sq, Rl, Ct, It] = await Promise.all(['src/sim/guild.js', 'src/sim/hall.js', 'src/sim/trip.js', 'src/sim/realm.js', 'src/sim/away.js', 'src/sim/town.js', 'src/sim/rivals.js', 'src/sim/life.js', 'src/sim/changes.js', 'src/sim/vault.js', 'src/sim/forge.js', 'src/sim/houses.js', 'src/sim/cult.js', 'src/sim/names.js', 'src/sim/company.js', 'src/sim/squads.js', 'src/sim/relics.js', 'src/sim/continuity.js', 'src/sim/items.js'].map(imp));
  const Fl = await imp('src/view/companyfile.js'), A = await imp('src/sim/arcs.js'), St = await imp('src/sim/steward.js'), Ba = await imp('src/sim/camps.js'), { DAY, HOUR, dayNo, siteById, RANKS, MAX_LV } = Re;
  const seen = new Map(); const add = (sev, area, text, where, fix) => { const k = sev + area + text.replace(/\d+/g, '#'); if (seen.has(k)){ seen.get(k).n++; return; } const f = F(sev, area, text, where, fix); f.n = 1; seen.set(k, f); out.push(f); };
  for (let k = 0; k < N; k++){
    const g = G.newGuild(); g.realm.seed = 3001 + k*7717; const know = {}; let feedSeen = 0; const stashSeen = new Set(); const ever = new Set(Object.keys(g.heroes));
    const advance = secs => {
      H.tickHall(g, secs, Co.awayNames(g));
      const day = dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; Re.realmDay(g); To.townDay(g); Va.vaultDay(g); Fo.forgeDay(g); Ho.housesDay(g); Cu.cultDay(g); Ch.worldDay(g); St.stewardDay(g); }
      const hr = Math.floor(g.clock / HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
      for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; Co.fixCompany(g); Rl.fixRelics(g); Rl.seedRivalRelics(g); Sq.squadsHour(g, know); Li.lifeHour(g); Ch.postHour(g, it => G.addToStash(g, it)); Ba.basesHour(g);
        Ri.rivalsHour(g); Ri.wallHour(g); Va.raidHour(g, g.realm.lastHour, Co.awayNames(g)); Ho.housesHour(g, Co.awayNames(g)); }
      Na.nameRivals(g);
      if (g.realm.request && g.clock > g.realm.request.until) Ri.answerRequest(g, Ri.charterAnswer(g), it => G.addToStash(g, it), () => null);
      for (let i = 0; i < 4; i++){ const r = Tr.tripStep(g); if (!r) break;
        if (r === 'delve'){ const T = g.realm.trip, site = siteById(T.site), o = Tr.contractOpts(g, site), gs = G.startOf(g, site, T.party);
          for (const b of Ct.checkDelve(g, T.party)) add('error', 'continuity', b.text, `guild ${k}, day ${dayNo(g)}`);
          const S = Aw.resolveContract(gs, o, T.seed, know); S.ropts = o; H.tickHall(g, S.t, T.party); G.settle(g, S); Tr.tripBack(g); } } };
    let prev = Ct.snapshot(g);
    for (let h = 0; h < DAYS*24; h++){
      const where = `guild ${k}, day ${dayNo(g)} ${h % 24}:00`;
      try { advance(HOUR); } catch (e){ add('error', 'crash', `The simulation crashed: ${e.message}`, `${where} · ${String(e.stack).split('\n')[1] || ''}`.trim()); break; }
      for (const b of Ct.continuity(g, prev)) add('error', 'continuity', b.text, where);
      prev = Ct.snapshot(g);
      for (const n of Object.keys(g.heroes)) ever.add(n);
      // numbers stay numbers
      if (!Number.isFinite(g.gold) || g.gold < 0) add('error', 'economy', `Gold is ${g.gold}.`, where);
      if (!Number.isFinite(g.realm.renown) || g.realm.renown < 0) add('error', 'economy', `Renown is ${g.realm.renown}.`, where);
      for (const [m, v] of Object.entries(g.materials || {})) if (!Number.isFinite(v) || v < 0) add('error', 'economy', `Material ${m} is ${v}.`, where);
      // heroes
      for (const [n, hh] of Object.entries(g.heroes)){
        if (!(hh.lv >= 1 && hh.lv <= MAX_LV) || hh.lv !== Math.floor(hh.lv)) add('error', 'heroes', `${n}'s level is ${hh.lv}.`, where);
        if (!Number.isFinite(hh.xp || 0) || (hh.xp || 0) < 0) add('error', 'heroes', `${n}'s experience is ${hh.xp}.`, where);
        if (hh.mood != null && !(hh.mood >= -1 && hh.mood <= 1)) add('error', 'heroes', `${n}'s mood is ${hh.mood} (outside -1..1).`, where);
        if (hh.graveUntil && hh.graveUntil - g.clock > 7.05*DAY) add('error', 'heroes', `${n}'s grave wound lasts more than a week.`, where);
        if ((hh.injuredUntil || 0) - g.clock > DAY*1.02 && !(hh.graveUntil && hh.graveUntil >= hh.injuredUntil)) add('error', 'heroes', `${n} is wounded for ${(((hh.injuredUntil - g.clock)/DAY)).toFixed(2)} days (wounds last a day at most).`, where, 'The user\'s rule, 28 Oct.');
        for (const [sl, it] of Object.entries(hh.gear || {})){ if (!it) continue;
          if (!Number.isFinite(it.power)) add('error', 'items', `${n}'s ${sl} has power ${it.power}.`, where);
          if (It.canUse && !It.canUse(hh.cls, it, hh.lv)) add('warn', 'items', `${n} (${hh.cls}, level ${hh.lv}) wears ${it.name}, which they cannot use.`, where, 'Equip limit: level + 5, and the calling.'); } }
      // the Company and the squads
      const C = g.company || {}; for (const m of C.members || []) if (!g.heroes[m]) add('error', 'company', `${m} is in the Company but no longer in the guild.`, where);
      const inSq = new Map(); for (const S of ((g.squads || {}).list || [])) for (const m of S.members || []){ if (inSq.has(m)) add('error', 'squads', `${m} is in two squads.`, where); inSq.set(m, S); if ((C.members || []).includes(m)) add('error', 'squads', `${m} is in the Company and in a squad.`, where); if (!g.heroes[m]) add('error', 'squads', `${m} is in a squad but not in the guild.`, where); }
      // the journey
      const T = g.realm.trip; if (T){ if ((T.phase === 'out' || T.phase === 'back') && !(T.end >= T.start)) add('error', 'journey', `A journey ends before it starts (${T.start} to ${T.end}).`, where);
        for (const e of T.events || []) if (!(e.at >= 0 && e.at <= 1)) add('error', 'journey', `A road event sits at ${e.at} of the way.`, where);
        for (const n of T.party || []) if (!g.heroes[n]) add('error', 'journey', `${n} is travelling with the Company but is not in the guild.`, where);
        if (T.phase === 'out' && (T.party || []).some(n => (T.carry || []).includes(n))) add('error', 'journey', 'A hero both walks and is carried.', where);
        for (const n of T.phase !== 'epic' ? T.carry || [] : []){ const h = g.heroes[n]; if (!h || (h.injuredUntil || 0) > (g.clock || 0)) continue;      /* (mended: up again, never shown as carried, 423) */
          if (/WOUNDED/.test(Co.heroWhere(g, n) || '') || Fl.fileOf(g).bed.includes(n)) add('error', 'journey', `${n} is still shown as carried by the Company though the wound has mended.`, where); } }
      // rank never runs ahead of renown
      const ri = RANKS.findIndex(r => r[0] === g.realm.rank); if (ri >= 0 && (g.realm.renown || 0) < RANKS[ri][1]) add('error', 'realm', `Rank ${g.realm.rank} with only ${g.realm.renown} renown.`, where);
      // relics: one of each, shown only if owned
      const RL = g.relics; if (RL){ const own = (RL.owned || []).map(o => o && o.id != null ? o.id : o);      /* (owned are records {id, day, from}: compare their ids, iq-m5-064) */ if (new Set(own).size !== own.length) add('error', 'relics', 'The guild owns the same relic twice.', where); for (const s of RL.shown || []) if (!own.includes(s)) add('error', 'relics', `Relic ${s} is on a podium but not owned.`, where); }
      // the feed: every new line read as the player reads it
      const feed = g.realm.feed || []; if (feed.length < feedSeen) feedSeen = 0;
      for (const e of feed.slice(feedSeen)){ for (const f of lineFaults(e.text)) add(/placeholder|program/.test(f) ? 'error' : 'warn', 'feed', `A feed line has ${f}: "${String(e.text).slice(0, 110)}"`, where);
        for (const n of ['Brann', 'Wren', 'Odrin', 'Brynja']) if (new RegExp('\\b' + n + '\\b').test(e.text) && !ever.has(n)) add('error', 'feed', `The feed names ${n}, who has never been in this guild: "${String(e.text).slice(0, 100)}"`, where); }
      feedSeen = feed.length;
      // the stash keeps only upgrades (the user, 28 Oct): anything new in it must be wanted by someone, or locked
      for (const it of g.stash || []){ if (stashSeen.has(it.uid)) continue; stashSeen.add(it.uid); if (it.locked) continue;
        const want = G.wantedBy(g, it);      // (the stash's own rule, sim/guild.js: since iq-m5-170 by the card's numbers)
        if (!want) add('warn', 'stash', `${it.name} went into the stash though nobody would wear it${it.forged ? ' (forged)' : it.via ? ' (via ' + it.via + ')' : it.got ? ' (' + it.got + ')' : ''}.`, where, 'The stash keeps only upgrades; sell or salvage the rest.'); }
      // the journal never counts the road to the end
      if (h % 24 === 0){ const J = A.journal(g); for (const o of J.open) if (/\b\d+\s*(of|\/)\s*\d+\b|\bstep \d/i.test(o.now || '')) add('warn', 'journal', `The journal shows a count: "${o.now}"`, where); }
    }
  }
  for (const f of out) if (f.n > 1) f.text += ` (seen ${f.n} times)`;
  return out; }
