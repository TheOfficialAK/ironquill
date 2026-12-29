// Quests with purpose (iq-m5-064), the policing's pass:
//   data   every road scene ends properly: each outcome its beats can take has closing beats (sim/scene.js close), every
//          beat's action is one the engine plays and the view draws, every closing line plain words; every road event
//          is a scene; the quest log's words (state words, the reasons a quest waits) and the wall's parts plain, British,
//          no football, the font's letters; tips with a HOW and the handbook's page for the log
//   sim    guilds played for weeks with the player's hand on the log now and then: an accepted quest is worked within
//          QLOG_TUNE.idle days or the log says why (sim/questlog.js questFaults), a tracked quest is worked, no line of
//          the log counts steps or quests; the wall never says the same thing twice inside its span, and its words hold
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AMERICAN = /\b(armor|honor|colors?|favor|gray|neighbor|theater|defense|traveler|center)\b/i;
const word = (out, area, at, k, s) => { const v = String(s || '');
  if (AMERICAN.test(v)) out.push(F('warn', area, `${k} uses American spelling: "${v.slice(0, 80)}"`, at));
  if (/\b(football|soccer|offside|striker|goalkeeper|penalty kick|premier league)\b/i.test(v)) out.push(F('error', area, `${k}: football content: "${v.slice(0, 80)}"`, at));
  if (/[^\x20-\x7e]/.test(v.replace(/·|«G»|«g\^?»|«O»/g, 'x'))) out.push(F('error', area, `${k} has a letter the font may lack: "${v.slice(0, 60)}"`, at));
  if (/\bnatural (20|1)\b|\bDC ?\d|\bd20\b/i.test(v)) out.push(F('error', area, `${k} uses dice jargon: "${v.slice(0, 60)}"`, at)); };
const ACTS = new Set(['pray', 'dance', 'rummage', 'smash', 'pry', 'browse', 'kneel', 'bind', 'give', 'lift', 'bandage', 'wave', 'salute', 'cheer', 'mourn', 'search', 'light', 'sit', 'eatsit', 'warmsit', 'haul']);      // (eatsit, warmsit, haul: drawn by view/rigdata.js, the roadside places' work, iq-m5-459)
const BEATS = new Set(['walk', 'say', 'act', 'npc', 'wait', 'fx', 'fight', 'duel', 'flee', 'if', 'go', 'ferry', 'bell', 'fetch', 'npcs', 'rouse', 'takeup', 'bear', 'split', 'busy', 'talk']);      // (talk: a conversation on a visit, played as its lines, run.js and sim/visittalk.js, iq-m5-463)      // (split, busy: the Company in twos and threes, a local at their work, run.js splitBeat, iq-m5-459)      // (npcs, rouse, takeup, bear: a carry-out's beats, iq-m5-289)      // (bell, fetch: the ferry's bell rung and the ferryman fetched over, iq-m5-216)      // (ferry: the Company poled over a river, iq-m5-146)

export async function data(){
  const out = [], SC = await imp('src/sim/scene.js'), E = await imp('src/sim/events.js'), WL = await imp('src/sim/wall.js'), QL = await imp('src/sim/questlog.js'), LF = await imp('src/sim/life.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  const at = 'src/sim/scene.js', PLACE = new Set(SC.PLACE_SCENES || []);
  const beatOk = (id, b) => { if (!BEATS.has(b[0])) out.push(F('error', 'scenes', `${id}: a beat the engine does not play ("${b[0]}").`, at)); if (b[0] === 'act' && !ACTS.has(b[2])) out.push(F('error', 'scenes', `${id}: an action nothing draws ("${b[2]}").`, at));
    if (b[0] === 'if') beatOk(id, b[2]); if (b[0] === 'say') word(out, 'scenes', at, id, b[2]); };
  for (const [id, S] of Object.entries(SC.SCENES)){ for (const bs of Object.values(S.beats)) for (const b of bs) beatOk(id, b);
    if (PLACE.has(id)) continue;
    if (!S.close){ out.push(F('error', 'scenes', `${id} has no closing: it walks off without showing how it ended.`, at, 'Give it close beats by outcome (the user\'s point 4).')); continue; }
    for (const k of Object.keys(S.beats)){ const c = S.close[k] || S.close.any; if (!c) out.push(F('error', 'scenes', `${id}: the "${k}" outcome has no closing.`, at));
      else for (const b of Array.isArray(c) ? c : [...(c.held || []), ...(c.fell || [])]) beatOk(id, b);
      const fights = S.beats[k].some(b => b[0] === 'fight'); if (fights && c && Array.isArray(c) && !c.some(b => b[0] === 'if')) out.push(F('warn', 'scenes', `${id}: a fight's closing does not tell a win from a loss.`, at)); } }
  for (const e of E.EVENTS.filter(e => e.at === 'road')) if (!SC.SCENES[e.id] && e.w > 0) out.push(F('warn', 'scenes', `The road event "${e.id}" is only a line in the feed, not a scene.`, 'src/sim/events.js'));
  for (const [k, v] of Object.entries(SC.SCENE_MEANS)) word(out, 'scenes', at, 'SCENE_MEANS.' + k, typeof v === 'function' ? v(2) : v);
  // the wall's parts
  for (const [k, v] of Object.entries(WL.WALL_CORE)) for (const t of Array.isArray(v) ? v : Object.values(v).flat()) word(out, 'wall', 'src/sim/wall.js', 'wall.' + k, t);
  if (WL.wallParts() < 350) out.push(F('warn', 'wall', `The wall has only ${WL.wallParts()} parts to build posts from (the user asked for at least three times the old 122 lines).`, 'src/sim/wall.js'));
  // the log's words, tips and the handbook
  for (const [k, v] of Object.entries(LF.PURPOSE)) word(out, 'quests', 'src/sim/life.js', 'PURPOSE.' + k, v.say);
  for (const k of ['quests', 'trackQuest', 'purpose', 'sceneOutcome', 'questState:offered', 'questState:accepted', 'questState:inhand', 'questState:done', 'questState:lapsed', 'questState:dropped']){
    const t = TP.tipOf(k); if (!t) out.push(F('error', 'quests', `No tip for "${k}".`, 'src/view/tips.js')); else if (!t.how) out.push(F('error', 'quests', `The tip "${k}" has no HOW.`, 'src/view/tips.js')); }
  if (!HB.pageById('questlog')) out.push(F('error', 'quests', 'The handbook has no page for the quest log.', 'src/view/handbook.js'));
  out.push(F('info', 'quests', `Scenes with a closing: ${Object.values(SC.SCENES).filter(S => S.close).length}; the wall builds from ${WL.wallParts()} parts.`, at));
  return out;
}

export async function sim(o){
  const out = [], days = (o && o.days) || 30, guilds = (o && o.guilds) || 2, { player } = await imp('tools/police/sim.mjs'), RE = await imp('src/sim/realm.js'), QL = await imp('src/sim/questlog.js'), WL = await imp('src/sim/wall.js');
  let tracked = 0, worked = 0, posts = 0, near = 0, faults = new Map(); const nearT = [];
  for (let k = 0; k < guilds; k++){ const {g, advance} = await player(7100 + k*7919); let tr = null, t0 = 0, last = 0; const texts = [];
    for (let h = 0; h < days*24; h++){ advance(RE.HOUR); const day = RE.dayNo(g);
      if (h % 24 === 12 && day % 7 === 2 && !tr){ const e = QL.questLog(g).find(e => e.state === 'accepted' && e.target && !e.target.wait); if (e){ QL.trackQuest(g, e.key); tr = e.key; t0 = h; tracked++; } }
      if (tr){ const e = QL.questEntry(g, tr); if (!e || e.state === 'inhand' || e.state === 'done'){ worked++; tr = null; g.qlog.track = null; } else if (h - t0 > 24*6){ out.push(F('warn', 'quests', `Guild ${k}: the tracked quest "${e.title}" was not worked in six days (${JSON.stringify(e.target)}).`, 'src/sim/questlog.js')); tr = null; g.qlog.track = null; } }
      if (h % 6 === 0) for (const f of QL.questFaults(g)){ const key = f.k + f.text.replace(/\d+/g, '#'); if (!faults.has(key)){ faults.set(key, 1); out.push(F(f.k === 'count' ? 'error' : 'warn', 'quests', `Guild ${k}, day ${day}: ${f.text}.`, 'src/sim/questlog.js')); } }
      for (const p of g.realm.wall || []) if (p.id > last){ last = p.id; posts++; texts.push(p.text); const i = texts.length > 1 ? texts.lastIndexOf(p.text, texts.length - 2) : -1; if (i >= 0 && texts.length - 1 - i < WL.WALL_TUNE.span){ near++; nearT.push(p.text + ' (' + (texts.length - 1 - i) + ' posts apart)'); }
        if (/\{\w+\}|undefined|NaN|\bnull\b/.test(p.text)) out.push(F('error', 'wall', `A broken post: "${p.text}"`, 'src/sim/wall.js')); word(out, 'wall', 'src/sim/wall.js', 'a post', p.text); } } }
  if (near) out.push(F('error', 'wall', `The wall said the same thing again ${near} times inside its span of ${WL.WALL_TUNE.span}: ${nearT.slice(0, 3).map(t => `"${t}"`).join(', ')}.`, 'src/sim/wall.js'));
  out.push(F('info', 'quests', `${guilds} guilds, ${days} days: ${tracked} quests tracked, ${worked} worked; ${posts} posts on the wall (${(posts/guilds/days).toFixed(1)} a day).`, 'src/sim/questlog.js'));
  return out;
}
