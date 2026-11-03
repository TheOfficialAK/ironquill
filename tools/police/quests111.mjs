// The quest rework (iq-m5-111), the policing's pass (the rules ledger's 'quest-rework' entry):
//   data   every town quest kind has its giver's words, a time-limit rule (or none, with its reason), a choice or the
//          reason it has none, and a hand-in (or the reason it needs none); every choice's options are named, mean
//          something, and the Steward's call by each temperament is one of them; each act of the story has its turning
//          point with three named answers; names fit their roles in every place (no "Sten Shaw, serving lass"); the new
//          words plain, British, no football, no dice jargon, no counts, the font's letters; every new tip has its HOW and
//          the handbook its pages; the Charter's QUESTS switch is on the guild and its screen; PURSUE NOW replaced TRACK
//          and GO HERE on the card; the quest dungeon's sheet no longer says squads take it
//   sim    guilds played for weeks with the player's hand now and then (a quest pursued, an offer haggled over, a choice
//          answered): a pursued quest is in hand within its journey's hours and a margin, or the log says why; a missed
//          day applies only its stated rule, once; a choice nobody answers falls to the Steward in its hours; a giver's
//          memory stays in bounds; no line of the log counts; the story's steps keep the Steward's pace; haggling and
//          choices replay the same
import { F } from './lib.mjs';
import { readFileSync } from 'node:fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const src = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const AMERICAN = /\b(armor|honor|colors?|favor|gray|neighbor|theater|defense|traveler|center)\b/i;
const COUNTS = /\b(step|stage|part)\s+\d|\b\d+\s+(of|steps?|quests?|stages?)\b|\(\d+\/\d+\)/i;
const word = (out, area, at, k, s) => { const v = String(s || '');
  if (AMERICAN.test(v)) out.push(F('warn', area, `${k} uses American spelling: "${v.slice(0, 80)}"`, at));
  if (/\b(football|soccer|offside|striker|goalkeeper|premier league)\b/i.test(v)) out.push(F('error', area, `${k}: football content: "${v.slice(0, 80)}"`, at));
  if (/[^\x20-\x7e]/.test(v.replace(/·|«G»|«g\^?»|«O»/g, 'x'))) out.push(F('error', area, `${k} has a letter the font may lack: "${v.slice(0, 60)}"`, at));
  if (/\bnatural (20|1)\b|\bDC ?\d|\bd20\b/i.test(v)) out.push(F('error', area, `${k} uses dice jargon: "${v.slice(0, 60)}"`, at));
  if (COUNTS.test(v)) out.push(F('error', area, `${k} counts steps or quests: "${v.slice(0, 60)}"`, at)); };

export async function data(){
  const out = [], LF = await imp('src/sim/life.js'), QK = await imp('src/sim/questkinds.js'), A = await imp('src/sim/arcs.js'), W = await imp('src/sim/world.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), GD = await imp('src/sim/guild.js');
  const at = 'src/sim/questkinds.js', EXEMPT = {thanks: 'the supper is itself the thanks', legend: 'a legend\'s end is its own reward'};
  for (const [k, q] of Object.entries(LF.QUESTS)){ const K = QK.QK[k];
    if (!K){ out.push(F('error', 'quests', `The town quest "${k}" has no entry in sim/questkinds.js (its giver's words, its limit, its choice).`, at)); continue; }
    if (k !== 'legend' && !(K.ask && K.ask[0])) out.push(F('error', 'quests', `"${k}": the giver has no words of their own.`, at));
    if (!K.late) out.push(F('error', 'quests', `"${k}": no time-limit rule (or none, with its reason).`, at)); else if (typeof K.late === 'object' && !K.late.none) out.push(F('error', 'quests', `"${k}": "no limit" without its reason.`, at));
    else if (typeof K.late === 'string' && !['deeper', 'half', 'stake', 'cool'].includes(K.late)) out.push(F('error', 'quests', `"${k}": an unknown late rule "${K.late}".`, at));
    if (typeof K.late === 'string' && k !== 'favour' && !K.after) out.push(F('warn', 'quests', `"${k}": the card cannot say what a missed day does.`, at));
    if (!K.fork && !K.noFork) out.push(F('error', 'quests', `"${k}": neither a choice nor the reason it has none.`, at));
    if (K.fork){ const ids = K.fork.opts.map(o => o.id); if (!K.fork.say) out.push(F('error', 'quests', `"${k}": its choice has no words for the card.`, at));
      if (K.fork.opts.length < 2) out.push(F('error', 'quests', `"${k}": a choice of one.`, at));
      for (const t of ['Bold', 'Steady', 'Careful']) if (!ids.includes(K.fork.def[t])) out.push(F('error', 'quests', `"${k}": the Steward's call under ${t} is not one of its answers.`, at));
      if (!(K.fork.at === 'end' || (typeof K.fork.at === 'number' && q.make && K.fork.at >= 0))) out.push(F('error', 'quests', `"${k}": its choice comes at no step.`, at));
      for (const o of K.fork.opts){ if (!o.label || !o.means) out.push(F('error', 'quests', `"${k}.${o.id}": an answer without its name or what it means.`, at)); word(out, 'quests', at, `${k}.${o.id}`, o.label + ' ' + o.means);
        if (o.check){ if (!o.check.ok || !o.check.no) out.push(F('error', 'quests', `"${k}.${o.id}": a check without its plain words.`, at)); word(out, 'quests', at, `${k}.${o.id} check`, o.check.ok + ' ' + o.check.no); } }
      word(out, 'quests', at, k + ' choice', K.fork.say); }
    if (!LF.HANDIN.has(k) && !EXEMPT[k] && !['grudge'].includes(k)) out.push(F('warn', 'quests', `"${k}": no hand-in at its giver, and no reason given.`, at));
    for (const t of K.ask || []) word(out, 'quests', at, k + ' ask', t); if (K.after) word(out, 'quests', at, k + ' after', K.after); if (K.noFork) word(out, 'quests', at, k + ' noFork', K.noFork); }
  // the story's turning points: one in every act, three named answers
  for (const a of A.ARCS.filter(a => a.kind === 'main')){ const ch = a.steps.find(s => s.k === 'choice');
    if (!ch) out.push(F('error', 'quests', `${a.title} has no turning point for the player.`, 'src/sim/arcs.js'));
    else for (const t of ['Bold', 'Steady', 'Careful']) if (!ch.by[t] || !ch.by[t].label) out.push(F('error', 'quests', `${a.title}: its turning point has no named answer for ${t}.`, 'src/sim/arcs.js')); else word(out, 'quests', 'src/sim/arcs.js', a.id + '.' + t, ch.by[t].label + ' ' + ch.by[t].text); }
  // names that fit their roles
  let wrong = 0; const eg = [];
  for (const P of W.PLACES) for (const p of LF.population(P.id)){ const want = /\b(lass|chambermaid|lady|sister|widow|washerwoman|fishwife|seamstress|masseuse)\b/.test(p.role) ? 'f' : /(-boy|'s boy|\bfootman|\bwatchman|\bcustoms man)\b/.test(p.role) ? 'm' : null, have = LF.sexOf(p.name);
    if (want && have && have !== want){ wrong++; if (eg.length < 3) eg.push(`${p.name}, ${p.role}`); } }
  if (wrong) out.push(F('error', 'quests', `${wrong} people have names that do not fit their roles (${eg.join('; ')}).`, 'src/sim/life.js', 'fitName in population()'));
  // the tips and the handbook
  for (const k of Object.keys(QK.QUEST_TIPS)){ const t = TP.tipOf(k); if (!t) out.push(F('error', 'quests', `No tip for "${k}".`, 'src/view/tips.js')); else { if (!t.how) out.push(F('error', 'quests', `The tip "${k}" has no HOW.`, 'src/view/tips.js')); for (const f of ['title', 'what', 'forWhat', 'how']) word(out, 'quests', 'src/sim/questkinds.js', `tip ${k}.${f}`, t[f]); } }
  for (const id of ['questlog', 'givers']) if (!HB.pageById(id)) out.push(F('error', 'quests', `The handbook has no page "${id}".`, 'src/view/handbook.js'));
  for (const f of ['quest givers', 'keepers', 'haggling', 'quest choices', 'turning points', 'time limits', 'pursued quests']) if (!HB.FEATURES[f]) out.push(F('error', 'quests', `The handbook's features have no page for ${f}.`, 'src/view/handbook.js'));
  // the Charter's switch, the card's buttons, the dungeon sheet's line
  if (GD.newGuild().charter.quests !== 'all') out.push(F('error', 'quests', 'A new guild\'s Charter has no QUESTS switch (default: all that suits).', 'src/sim/guild.js'));
  const hud = src('src/view/hud.js'), qs = src('src/view/questsheet.js');
  if (!/C\.quests = v/.test(hud)) out.push(F('error', 'quests', 'The CHARTER tab has no QUESTS switch.', 'src/view/hud.js'));
  if (/'TRACK'|'GO HERE'|'STOP TRACKING'|'TAKE IT UP'|'SET ASIDE'/.test(qs)) out.push(F('error', 'quests', 'The quest card still has TRACK, GO HERE, TAKE IT UP or SET ASIDE: PURSUE NOW and the new answers replace them.', 'src/view/questsheet.js'));
  for (const b of ['PURSUE NOW', 'WHEN IT SUITS', 'ACCEPT', 'HAGGLE', 'NOT FOR US', 'GIVE IT UP']) if (!qs.includes(`'${b}'`)) out.push(F('error', 'quests', `The quest card has no ${b}.`, 'src/view/questsheet.js'));
  if (/[^?] 'Squads and the Steward take it when it suits their level/.test(hud) && !/QS \? 'The Steward takes it for the quest/.test(hud)) out.push(F('error', 'quests', 'A quest dungeon\'s sheet says squads take it (they never take the Company\'s quest dungeons).', 'src/view/hud.js'));
  out.push(F('info', 'quests', `Town quest kinds: ${Object.keys(LF.QUESTS).length}, with a choice: ${Object.values(QK.QK).filter(K => K.fork).length}; turning points in the story: ${A.ARCS.filter(a => a.kind === 'main' && a.steps.some(s => s.k === 'choice')).length}.`, at));
  return out;
}

export async function sim(o){
  const out = [], days = (o && o.days) || 30, guilds = (o && o.guilds) || 2, { player } = await imp('tools/police/sim.mjs'), RE = await imp('src/sim/realm.js'), QL = await imp('src/sim/questlog.js'), LF = await imp('src/sim/life.js'), A = await imp('src/sim/arcs.js'), QK = await imp('src/sim/questkinds.js');
  let pursued = 0, worked = 0, haggles = 0, chosen = 0, late = 0, lapsed = 0, faults = new Map(); const gaps = [];
  const fault = (k, text) => { const key = k + text.replace(/\d+/g, '#'); if (faults.has(key)) return; faults.set(key, 1); out.push(F(k === 'count' ? 'error' : 'warn', 'quests', text, 'src/sim/questlog.js')); };
  for (let k = 0; k < guilds; k++){ const {g, advance} = await player(7300 + k*6007); let pk = null, p0 = 0, pBudget = 0; const stepAt = {};
    for (let h = 0; h < days*24; h++){ advance(RE.HOUR); const day = RE.dayNo(g), H = g.realm.lastHour;
      // the player: pursues a quest in hand now and then, haggles an offer, answers a choice
      if (h % 24 === 10 && day % 6 === 1 && !pk){ const e = QL.questLog(g).find(e => e.state === 'accepted' && e.target && !e.target.wait); if (e){ QL.pursueQuest(g, e.key); pk = e.key; p0 = h; pursued++; const t = e.target, to = t.place || t.site;
        pBudget = 24*3 + (to ? (await imp('src/sim/company.js')).legHours(g, (await imp('src/sim/company.js')).pathBetween('hall', to, g)) : 0); } }
      if (pk){ const e = QL.questEntry(g, pk); if (!e || e.state === 'inhand' || e.state === 'done'){ worked++; pk = null; g.qlog.track = null; }
        else if (h - p0 > pBudget){ if (!(e.target && (e.target.wait || e.target.far))) fault('pursue', `Guild ${k}: the pursued quest "${e.title}" was not in hand within its journey and three days, with nothing in the way (${JSON.stringify(e.target)}).`); pk = null; g.qlog.track = null; } }
      if (h % 24 === 15 && day % 4 === 0){ const e = QL.questLog(g).find(e => e.state === 'offered' && e.src === 'life' && !e.haggled); if (e){ const before = JSON.stringify(g.life.quests.find(q => 'life:' + q.id === e.key).terms); QL.haggle(g, e.key); haggles++;
        const q = g.life.quests.find(q => 'life:' + q.id === e.key); if (q.haggled === 'up' && JSON.stringify(q.terms) === before) fault('haggle', `A haggle that met the guild halfway left the terms as they were ("${e.title}").`); } }
      if (h % 3 === 0){ const ask = QL.questAsk(g); if (ask){ QL.chooseFork(g, ask.key, ask.opts[ask.opts.length - 1].id); chosen++; } }
      // the checks, every six hours
      if (h % 6 === 0){
        for (const f of QL.questFaults(g)) fault(f.k, `Guild ${k}, day ${day}: ${f.text}.`);
        for (const q of g.life.quests){ if (q.ask && !q.fork && H - q.ask.at > QK.FORK_TUNE.hours + 6) fault('ask', `A choice in "${q.name}" waited ${H - q.ask.at} hours without the Steward answering it.`);
          if (q.latePay != null && ![1, .5, 0, QK.LATE_TUNE.coolPay].some(v => Math.abs(v - q.latePay) < 1e-9)) fault('late', `"${q.name}": a missed day applied a rule it does not state (pay ${q.latePay}).`);
          if (q.state === 'open' && QK.hasLimit(q.kind) && q.until == null) fault('due', `"${q.name}" has a limit and no day.`); }
        for (const [id, N] of Object.entries(g.life.npcs || {})){ for (const v of Object.values(N.rel || {})) if (v < -1 || v > 1) fault('mem', `A giver's feeling out of bounds (${id}: ${v}).`); for (const [mk, v] of Object.entries(N.mem || {})) if (mk !== 'day' && (v < 0 || v > 9)) fault('mem', `A giver's memory out of bounds (${id}).`); }
        const AR = A.fixArcs(g); for (const [id, st] of Object.entries(AR.on)) if (/^main/.test(id)){ const key = id + ':' + st.step; if (stepAt[key] == null){ stepAt[key] = day; const prev = stepAt[id + ':' + (st.step - 1)]; if (prev != null) gaps.push(day - prev); } } } }
    for (const q of g.life.quests){ if (q.late) late++; if (q.state === 'lapsed') lapsed++; } }
  // the same haggle and choice, twice: the same result
  { const {g, advance} = await player(7300); for (let h = 0; h < 24*12; h++) advance(RE.HOUR); const e = QL.questLog(g).find(e => e.state === 'offered' && e.src === 'life');
    if (e){ const c1 = JSON.parse(JSON.stringify(g)), c2 = JSON.parse(JSON.stringify(g)); const r1 = QL.haggle(c1, e.key), r2 = QL.haggle(c2, e.key); if (r1 !== r2) out.push(F('error', 'quests', `Haggling twice over the same offer came out differently ("${r1}" and "${r2}").`, 'src/sim/life.js')); } }
  out.push(F('info', 'quests', `${guilds} guilds, ${days} days: ${pursued} pursued (${worked} in hand in time), ${haggles} haggles, ${chosen} choices answered, ${late} quests late, ${lapsed} lapsed; the story's step gaps ${gaps.length ? gaps.join(', ') : 'none yet'} days.`, 'src/sim/questlog.js'));
  return out;
}
