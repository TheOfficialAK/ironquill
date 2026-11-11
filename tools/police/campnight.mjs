// Checks for iq-m5-100: the Company's camp, watchable (the user, 3 Nov: "when the company is camping outside, can we give
// the option to watch them in an instance map ... create a randomised set of possible scenarios ... the locales should
// change depending on where they are"; and "keep it private": the library's contents are never named in the player's
// words, only how camps work).
//   data   the library (src/sim/campscenes.js): enough happenings of every kind, several ways to play each; every beat
//          one the scene engine plays (the camp's own beats too), every spot one the camp's area has, every who a role,
//          every fx key in the effects table, every foe a kind the combat engine knows, every look a sprite; lines in
//          plain British English with no counts; a chain's later step needs its first; the camp's area for every locale
//          and kit: a bed for each member (stand-ins too, up to eight), a litter for each of the carried, the fire, seats,
//          a dungeon's way in when at one; the tips and the handbook page say how camps work and never name a happening
//   sim    guilds played for weeks: every hour the camp record matches the realm (who is there is the Company, nobody who
//          is elsewhere, the carried wounded present, the locale from the region at the camp's point, the season from
//          the calendar, the weather from the day), effects within their caps, nothing met inside the no-repeat span, the
//          same guild played twice settles every camp the same, continuity holds
//   live   each happening's scene played to its end in the camp's area (fights on the combat engine, never lethal:
//          nobody dead, the carried never stood up, nobody walks off the map)
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/sim/campnight.js', lib = 'src/sim/campscenes.js';
const LOCS = ['meadow', 'forest', 'fen', 'coast', 'mountain', 'snow', 'cinder'];
const COUNTRY = {meadow: 'field', forest: 'wood', fen: 'fen', coast: 'field', mountain: 'hills', snow: 'snow', cinder: 'ash'};

export async function data(){
  const out = [], CS = await imp(lib), CN = await imp(at), SC = await imp('src/sim/scene.js'), HB = await imp('src/view/handbook.js'), TI = await imp('src/view/tips.js'), META = (await imp('src/gfx/atlas-meta.js')).META;
  const runSrc = read('src/sim/run.js'), H = CS.HAPPEN, kinds = {};
  const BEATS = new Set(['walk', 'say', 'act', 'npc', 'wait', 'fx', 'fight', 'duel', 'flee', 'go', 'if', 'wake', 'sleep', 'home', 'goto', 'sit']);
  const ACTS = new Set(['kneel', 'bind', 'bandage', 'light', 'mourn', 'sit', 'wave', 'salute', 'cheer', 'lift', 'give', 'pry', 'rummage', 'search', 'smash', 'pray', 'dance', 'browse']);
  const WHO = /^(a|b|c|watch|all|hurt|hero|lead|other|cleric|npc\d?|foe\d)$/, FX = new Set(['eyes', 'star', 'flies', 'wisp', 'aurora', 'zzz', 'bird', 'sparks', 'mist', 'glow', 'bells', 'steam', 'splash', 'lantern', 'gold', 'heal', 'candle', 'coins', 'ash', 'fire', 'rocks', 'dust']);
  const SPOTS = new Set(['fire', 'pot', 'wood', 'cart', 'horse', 'watch', 'edge', 'edgeW', 'dark', 'across', 'lane', 'drill', 'sky', 'water', 'mouth', 'start', 'end', 'mid', 'tentA', 'tentB', 'set', 'camp', 'cover', 'north', 'south']);
  const FOES = new Set([...runSrc.matchAll(/^\s{2}([a-z_]+): \{(kinds|mon):/gm)].map(m => m[1])), LOOKS = new Set(['rival', 'dog', 'horse', 'bear', 'shade', 'hurt', 'fox', 'deer', 'hare', 'cat', 'boar', 'wolf', 'bats']);
  if (H.length < 80) out.push(F('error', 'camp', `The camp's library has only ${H.length} happenings (the user asked for many, 3 Nov).`, lib));
  const ids = new Set(); for (const q of H){ if (ids.has(q.id)) out.push(F('error', 'camp', `Happening "${q.id}" twice.`, lib)); ids.add(q.id); kinds[q.kind] = (kinds[q.kind] || 0) + 1;
    if (!CN.CAMP_FX[q.fx]) out.push(F('error', 'camp', `Happening "${q.id}" moves "${q.fx}", not in CAMP_FX.`, lib));
    if (!q.title || !/^[A-Z' ,-]+$/.test(q.title)) out.push(F('error', 'camp', `Happening "${q.id}" has no plain capital title.`, lib));
    if (!q.vs.length) out.push(F('error', 'camp', `Happening "${q.id}" has no way to play.`, lib));
    if (q.chain && q.chain.need && !H.some(z => z.chain && z.chain.k === q.chain.k && z.chain.set === q.chain.need)) out.push(F('error', 'camp', `"${q.id}" needs a step of "${q.chain.k}" nothing sets.`, lib));
    const npcs = q.npcs ? q.npcs({}) : [], foes = q.foes ? q.foes({danger: 4, cult: 60, fam: 'undead'}) : [];
    for (const n of npcs){ if (!LOOKS.has(n.look) && !META[n.look]) out.push(F('error', 'camp', `"${q.id}" brings "${n.look}", no sprite.`, lib)); if (n.at && !SPOTS.has(n.at)) out.push(F('error', 'camp', `"${q.id}" puts someone at "${n.at}", no such spot.`, lib)); }
    for (const f of foes) if (!FOES.has(f.kind)) out.push(F('error', 'camp', `"${q.id}" sets "${f.kind}" on the Company, a foe the combat engine does not know.`, lib));
    if (q.kind === 'fights' && !q.vs.every(v => v.some(b => b[0] === 'fight'))) out.push(F('error', 'camp', `"${q.id}" is a fight with no fight beat.`, lib));
    const beats = v => v.flatMap(b => b[0] === 'if' ? [b[2]] : [b]);
    q.vs.forEach((v, vi) => { for (const b of beats(v)){ const [k, a1, a2] = b;
      if (!BEATS.has(k)) out.push(F('error', 'camp', `"${q.id}" way ${vi + 1}: beat "${k}" the engine does not play.`, lib));
      if (['say', 'act', 'wake', 'sleep', 'home', 'goto', 'sit'].includes(k) && !WHO.test(a1)) out.push(F('error', 'camp', `"${q.id}" way ${vi + 1}: "${a1}" is nobody.`, lib));
      if (k === 'act' && !ACTS.has(a2)) out.push(F('error', 'camp', `"${q.id}" way ${vi + 1}: act "${a2}" is not drawn.`, lib));
      if (k === 'fx' && !FX.has(a1)) out.push(F('error', 'camp', `"${q.id}" way ${vi + 1}: fx "${a1}" is not drawn.`, lib));
      if ((k === 'fx' || k === 'goto' || k === 'npc') && !SPOTS.has(k === 'fx' ? a2 : k === 'goto' ? a2 : a2)) out.push(F('error', 'camp', `"${q.id}" way ${vi + 1}: no spot "${k === 'fx' ? a2 : a2}".`, lib));
      if (k === 'say') for (const t of [].concat(a2)){ if (/\b(color|honor|favor|gray|center|meter)\b/i.test(t)) out.push(F('error', 'language', `American spelling in a camp line: "${t}".`, lib));
        if (/\b\d+ (rooms?|steps?|floors?)\b/.test(t)) out.push(F('error', 'language', `A count in a camp line: "${t}".`, lib)); if (t.length > 90) out.push(F('warn', 'language', `A long camp line: "${t}".`, lib)); } } }); }
  for (const k of ['everyday', 'visitors', 'beasts', 'weather', 'strange', 'fights']) if (!(kinds[k] >= 5)) out.push(F('error', 'camp', `Too few happenings of the kind "${k}" (${kinds[k] || 0}).`, lib));
  // every locale and kit: a bed a member (up to eight), a litter for each carried, the fire, seats; a dungeon's way in
  for (const loc of LOCS) for (const shelter of ['roll', 'tarp', 'tent']) for (const n of [3, 6, 8]){
    const d = SC.buildArea(1000 + n*7 + loc.length, 'bivouac', {terrain: 'farm', region: loc === 'snow' ? 'frostspine' : loc === 'cinder' ? 'cinder' : loc === 'fen' ? 'gloamfen' : 'vellmarch', camp: {loc, country: COUNTRY[loc], dens: .1, month: 5, n, hurt: 2, site: n === 6 ? 2 : -1, water: loc === 'meadow', snow: loc === 'snow', kit: {shelter, fire: 2, banner: true, cart: 'cart', mules: 1, colt: 1, logs: true}}});
    const S = d.spots; if ((S.beds || []).length < n) out.push(F('error', 'camp', `A ${loc} camp with ${shelter === 'roll' ? 'bedrolls' : shelter === 'tarp' ? 'lean-tos' : 'tents'} has beds for ${(S.beds || []).length} of ${n}.`, 'src/sim/scene.js bivouac'));
    if ((S.litters || []).length < 2) out.push(F('error', 'camp', `A ${loc} camp has no litter for each of the carried wounded.`, 'src/sim/scene.js bivouac'));
    if (!S.fire || (S.seats || []).length < 5) out.push(F('error', 'camp', `A ${loc} camp has no fire or too few places to sit.`, 'src/sim/scene.js bivouac'));
    if (n === 6 && !S.mouth) out.push(F('error', 'camp', `A ${loc} camp at a dungeon has no way in drawn.`, 'src/sim/scene.js bivouac'));
    for (const p of [S.fire, ...(S.seats || [])]){ const i = Math.floor(p[1])*d.W + Math.floor(p[0]); if (d.tiles[i] !== 1) out.push(F('error', 'camp', `A ${loc} camp's fire or seat stands on water or rock.`, 'src/sim/scene.js bivouac')); } }
  // the words the player reads say how camps work, never what happens
  const words = [...Object.values(CN.CAMP_TIPS).flatMap(t => [t.what, t.how]), ...(p => p ? [p.what, p.you, p.guild, p.finish, p.where] : [])((HB.HANDBOOK || []).find(q => q.id === 'camp'))].join(' ').toLowerCase();
  if (!(HB.HANDBOOK || []).find(q => q.id === 'camp')) out.push(F('error', 'camp', 'The handbook has no page on the Company\'s camp.', 'src/view/handbook.js'));
  for (const k of ['companyCamp', 'campKit', 'campNight']){ const t = TI.tipOf(k); if (!t || !t.how) out.push(F('error', 'camp', `The tip "${k}" has no HOW.`, 'src/sim/campnight.js CAMP_TIPS')); }
  for (const q of H){ const t = q.title.toLowerCase(); if (t.length > 8 && words.includes(t)) out.push(F('error', 'camp', `The player's words name a happening ("${q.title}"): keep the library private.`, 'src/view/handbook.js')); }
  for (const w of ['wolves', 'bandits', 'fox', 'bear', 'stranger', 'wisp', 'pedlar']) if (new RegExp('\\b' + w + '\\b').test(words)) out.push(F('error', 'camp', `The camp's tips or handbook page mention "${w}": they must say how camps work, never what happens.`, 'src/view/handbook.js'));
  return out;
}

export async function sim(opts){
  const out = [], N = (opts && opts.guilds) || 2, DAYS = (opts && opts.days) || 20, CN = await imp(at), Ct = await imp('src/sim/continuity.js'), SV = await imp('src/sim/services.js'), CA = await imp('src/sim/calendar.js'), Re = await imp('src/sim/realm.js');
  const seen = new Set(), add = (sev, text, where) => { const k = sev + text.replace(/\d+/g, '#'); if (seen.has(k)) return; seen.add(k); out.push(F(sev, 'camp', text, where || at)); };
  const playOne = async seed => { const P = await player(seed), { g, advance } = P, log = []; let prevKey = null, camps = 0, happen = 0, prevSnap = null;
    for (let i = 0; i < DAYS*24*2; i++){ advance(Re.HOUR/2);
      const r = g.realm.cn; for (const f of CN.campFaults(g)) add('error', `A camp broke its rules: ${f}`);
      if (r){ if (r.key !== prevKey){ prevKey = r.key; camps++; log.push(r.key + ':' + r.slots.map(s => s.id + s.v).join(','));
          const reg = SV.regionAt(r.pt[0], r.pt[1]); if (r.land.region !== reg) add('error', `A camp's region (${r.land.region}) is not the realm's at its point (${reg}).`);
          const D = CA.dateOf(Re.dayNo(g)); if (r.land.camp.month !== D.month) add('error', `A camp's month (${r.land.camp.month}) is not the calendar's (${D.month}).`);
          const W = Re.weatherAt(g); if (r.land.wx !== W.k && !(r.land.wx === 'snow' && (W.k === 'rain' || W.k === 'storm'))) add('error', `A camp's weather (${r.land.wx}) is not the day's (${W.k}).`);
          if (r.land.region === 'cinder' && r.land.camp.snow) add('error', 'Snow lying on the Cinder Reach\'s warm ground at a camp.');
          const ids = r.slots.map(s => s.id); if (new Set(ids).size !== ids.length) add('error', 'A happening set twice in one camp.'); }
        for (const s of r.slots) if (s.done && s.o && !s.counted){ s.counted = true; happen++; if (s.o.party.some(p => !g.heroes[p.name])) add('error', 'A camp scene names a hero the guild does not have.'); } }
      if (prevSnap && g.realm.cn) for (const b of Ct.continuity(g, prevSnap)) add('error', `Continuity while camped: ${b.text}`); prevSnap = Ct.snapshot(g); }
    // nothing met again inside the span
    const M = g.realm.cnMem || {seen: []}, sp = CN.CAMP_TUNE.span; for (let i = 0; i < M.seen.length; i++){ const j = M.seen.indexOf(M.seen[i], i + 1); if (j > 0 && j - i < sp) add('error', `"${M.seen[i]}" met again ${j - i} happenings later (the span is ${sp}).`, lib); }
    return {log, camps, happen}; };
  for (let k = 0; k < N; k++){ const a = await playOne(5100 + k*977), b = await playOne(5100 + k*977);
    if (a.log.join('|') !== b.log.join('|')) add('error', 'The same guild played twice settled its camps differently (not deterministic).');
    if (!a.camps) add('warn', `A guild camped no nights in ${DAYS} days.`);
    out.push(F('info', 'camp', `Guild ${k + 1}: ${a.camps} camps and ${a.happen} happenings in ${DAYS} days.`, at)); }
  return out;
}

export async function live(){
  const out = [], CS = await imp(lib), CN = await imp(at), RU = await imp('src/sim/run.js'), P = await player(6200), { g, advance } = P; advance(3*1800);
  const names = Object.keys(g.heroes).slice(0, 6), carry = names.slice(4, 6);
  for (const q of CS.HAPPEN) for (let v = 0; v < q.vs.length; v++){
    const rec = CN.testRecord(g, {party: names.slice(0, 4), carry, id: q.id, v, loc: q.id === 'seals' || q.id === 'glowsea' ? 'coast' : q.id === 'frogs' || q.id === 'eelman' ? 'fen' : 'forest', water: true, siteKind: 2, site: q.kind === 'fights' || q.id === 'breath' || q.id === 'barrowsong' ? 'crypt' : null}), s = rec.slots[0];
    if (!s){ out.push(F('error', 'camp', `"${q.id}" could not be staged.`, lib)); continue; }
    const run = RU.resolveScene(s.o), R = run.result;
    if (run.heroes.some(h => h.dead)) out.push(F('error', 'camp', `Someone died at camp in "${q.id}".`, lib));
    if (run.heroes.some(h => h.carried && !h.downed)) out.push(F('error', 'camp', `A carried wounded stood up in "${q.id}".`, lib));
    if (R.time > 160) out.push(F('warn', 'camp', `"${q.id}" way ${v + 1} runs ${R.time} s.`, lib));
    if (run.heroes.some(h => h.x < .5 || h.y < .5 || h.x > run.d.W - .5 || h.y > run.d.H - .5)) out.push(F('error', 'camp', `Someone walked off the map in "${q.id}".`, lib));
    if (!run.log.length) out.push(setupFail('camp', `"${q.id}" played nothing.`, lib)); }
  CN.CN_TEST.rec = null;
  return out;
}
