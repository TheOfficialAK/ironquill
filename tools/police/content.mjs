// Content checks (iq-m5-054, the user's points 24, 20, 21, 18 and 11): the sites' own masters, road scenes worth watching
// and people standing apart in them, transient dungeons and the crowd budget, the other guilds' records and the ambush.
//   bosses()   data: every site has a master built for it (or the hand-made one kept where the story needs it), its art
//              exists, every move of its frame has a name, names are not shared, a frame off its grade is measured
//   spacing()  live: every road scene and every branch played to its first fight or its end; at every line spoken,
//              nobody stands on top of anybody else (the user, 31 Oct: "people stand at sensible distances")
//   sim()      sim: guilds played for weeks with an ambush laid now and then: transient dungeons never pass the crowd
//              budget and go once cleared, an ambush springs or lapses, the other guilds' standing and records stay sane
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { player, lineFaults } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));

export async function bosses(){
  const out = [], M = await imp('src/sim/monsters.js'), Re = await imp('src/sim/realm.js'), { META } = await imp('src/gfx/atlas-meta.js'), names = new Map();
  const KEYS = M.FRAME_MOVES;
  for (const s of Re.SITES){ if (s.dyn) continue; const b = M.bossSpec(s);
    if (!b){ if (!M.BOSS_KEEP.has(s.id)) out.push(F('error', 'bosses', `${s.name} has no master.`, 'src/sim/monsters.js bossSpec')); continue; }
    for (const n of b.layers) if (!META[n]) out.push(F('error', 'bosses', `The master of ${s.name} (${b.name}) asks for sprite "${n}", which is not in the atlas.`, 'src/sim/monsters.js GREAT'));
    for (const k of KEYS[b.frame]) if (!b.moves[k]) out.push(F('error', 'bosses', `The master of ${s.name} has no name for its ${k} move.`, 'src/sim/monsters.js moveNames'));
    for (const t of [b.name, ...Object.values(b.moves)]) for (const why of lineFaults(t)) out.push(F('warn', 'bosses', `"${t}" (${s.name}'s master): ${why}.`, 'src/sim/monsters.js'));
    if (names.has(b.name)) out.push(F('warn', 'bosses', `${s.name} and ${names.get(b.name)} share a master's name: ${b.name}.`, 'src/sim/monsters.js TITLES', 'Every site\'s master should be its own.'));
    names.set(b.name, s.name);
    const usual = s.grade <= 1 ? 'caller' : s.grade === 2 ? 'bulwark' : 'warden';
    if (b.frame !== usual && M.FRAME_K[b.frame + ':' + s.grade] == null) out.push(F('error', 'bosses', `The master of ${s.name} stands on the ${b.frame} frame at Grade ${s.grade}, which is not measured (FRAME_K).`, 'src/sim/monsters.js FRAME_K', 'Measure it with MON=1 SITES=all node tools/gradetest.mjs, then add its factor.'));
    if (!(b.size >= 1.3 && b.size <= 2.2)) out.push(F('warn', 'bosses', `The master of ${s.name} is drawn at ${b.size} times a person: a boss should be great, and fit its arena.`, 'src/sim/monsters.js GREAT'));
    // its lieutenants: on their own frames, never with a signature
    for (const k of ['gravecaller', 'sentinel']){ const L = M.bossSpec(s, k, 0); if (L.kind !== k) out.push(F('error', 'bosses', `A lieutenant of ${s.name} built for the ${k} frame came out as ${L.kind}.`, 'src/sim/monsters.js bossSpec'));
      if (L.sig) out.push(F('error', 'bosses', `A lieutenant of ${s.name} carries a signature (${L.sig}); lieutenants are lesser kin and fight as tuned.`, 'src/sim/monsters.js bossSpec')); } }
  // the families' variety on the first grades (the user: "the bosses in the first dungeons are all gravecallers")
  const early = Re.SITES.filter(s => !s.dyn && s.grade <= 2).map(s => M.bossSpec(s)).filter(Boolean);
  if (new Set(early.map(b => b.look)).size < 3) out.push(F('warn', 'bosses', `The first grades' masters come in only ${new Set(early.map(b => b.look)).size} looks.`, 'src/sim/monsters.js bossSpec'));
  if (new Set(early.map(b => b.frame)).size < 2) out.push(F('warn', 'bosses', 'The first grades\' masters all fight on one frame.', 'src/sim/monsters.js bossSpec'));
  return out; }

export async function spacing(){
  const out = [], RN = await imp('src/sim/run.js'), SC = await imp('src/sim/scene.js'), MIN = .95;
  const party = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Sefa', 'cleric']].map(([name, cls]) => ({name, cls, lv: 20}));
  for (const [id, S] of Object.entries(SC.SCENES)){ const branches = S.branches ? S.branches : S.beats.ok ? [1, -1] : S.beats[0] ? [0, 1] : [1];
    for (const b of branches){ const c = {luck: b === -1 ? -1 : 1, branch: S.branches ? b : S.beats[0] ? b : null, grade: 3, cult: false};
      const run = RN.newScene({seed: 4242 + id.length, id, map: S.map, land: S.land || {terrain: 'farm', region: 'vellmarch'}, level: 20, party, luck: c.luck, branch: c.branch, grade: c.grade,
        foes: S.foes ? S.foes(c) : [], npcs: S.npcs ? S.npcs(c) : [], vars: Object.assign({hero: 'Wren', dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, S.vars || {})});
      let worst = 9, at = '';
      for (let n = 0; n < 3000 && !run.result; n++){ const Sc = run.scene, beat = Sc.beats[Sc.bi]; if (Sc.phase !== 'beats') break;
        if (beat && beat[0] === 'say' && Sc.wait > 0 && Sc.wait < .4){ const P = [...run.heroes.filter(h => !h.downed), ...run.npcs.filter(w => w.alive && !w.big && w.layers && !['a_dog', 'a_horse'].includes(w.layers[0])), ...run.foes.filter(f => f.alive && !f.hidden)];
          const still = e => Math.hypot(e.x - e.px, e.y - e.py) < .001 && !e.goal;      // standing, not walking past
          for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++){ if (!still(P[i]) || !still(P[j])) continue; const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y); if (d < worst){ worst = d; at = `${P[i].name || 'someone'} and ${P[j].name || 'someone'}`; } } }
        RN.sceneStep(run); }
      if (worst < MIN) out.push(F('warn', 'scenes', `In the road scene ${id}${S.branches || S.beats[0] ? ` (${b})` : b === -1 ? ' (bad)' : ''}, ${at} stand ${worst.toFixed(2)} cells apart while someone speaks: a huddle.`, 'src/sim/run.js standAt, sceneWalk', 'People stand about a pace and a half apart (the user, 31 Oct).')); } }
  return out; }

export async function sim({days = 20} = {}){
  const out = [], seen = new Set(), add = (sev, area, text, where) => { const k = area + text.replace(/\d+/g, '#'); if (seen.has(k)) return; seen.add(k); out.push(F(sev, area, text, where)); };
  for (const seed of [5101, 6203]){
    const {g, advance, M} = await player(seed), Ri = await imp('src/sim/rivals.js'), Ch = await imp('src/sim/changes.js'), Re = await imp('src/sim/realm.js'), { HOUR, DAY, dayNo } = Re, { REGIONS } = await imp('src/sim/world.js');
    let laid = 0; const clearedAt = {};
    for (let h = 0; h < days*24; h++){ const where = `seed ${seed}, day ${dayNo(g)} ${h % 24}:00`;
      if (h % 96 === 40){ const lv = Math.max(...Object.values(g.heroes).map(q => q.lv || 1)), q = (g.realm.rivals ? g.realm.rivals.list : []).filter(z => z.alive && z.heroes.length >= 3).sort((a, b) => Math.abs(Ri.avgLv(a) - lv) - Math.abs(Ri.avgLv(b) - lv))[0];
        if (q && !Ri.layAmbush(g, q)) laid++; }
      try { advance(HOUR); } catch (e){ add('error', 'crash', `The simulation crashed: ${e.message}`, `${where} · ${String(e.stack).split('\n').slice(1, 4).join(' ')}`.trim()); break; }
      // the ambush: it springs or lapses, never lingers
      const A = g.realm.ambush; if (A && dayNo(g) > A.until + 1) add('error', 'rivals', `An ambush for ${A.name} was still laid on day ${dayNo(g)}, past its last day (${A.until}).`, where);
      for (const q of (g.realm.rivals ? g.realm.rivals.list : [])){ if (!(q.stand >= -100 && q.stand <= 100)) add('error', 'rivals', `${q.name}'s standing is ${q.stand}.`, where);
        if ((q.hist || []).length > 12 || (q.deeds || []).length > 10) add('error', 'rivals', `${q.name} keeps too long a record.`, where);
        if (q.grudge != null && !(q.grudge >= 0 && q.grudge <= 3)) add('error', 'rivals', `${q.name}'s grudge is ${q.grudge}.`, where); }
      // the transient dungeons: within the crowd budget, gone once cleared
      const D = (g.realm.dyn || {}).sites || [], live = D.filter(s => Ch.isTransient(s) && !s.gone);
      if (live.length > Ch.TRANSIENT.cap) add('error', 'world', `${live.length} transient dungeons on the map at once (the budget is ${Ch.TRANSIENT.cap}).`, where);
      for (const reg of Object.keys(REGIONS)){ const n = live.filter(s => s.region === reg).length; if (n > Ch.TRANSIENT.perRegion) add('warn', 'world', `${n} transient dungeons in ${REGIONS[reg].name} at once (two at most).`, where); }
      for (const s of live){ const st = g.realm.sites[s.id], T = g.realm.trip, busy = (T && (T.site === s.id || T.place === s.id)) || g.realm.next === s.id || ((g.squads && g.squads.list) || []).some(q => q.trip && q.trip.site === s.id) || (g.realm.rivals ? g.realm.rivals.list : []).some(q => q.trip && q.trip.site === s.id);
        if (st && st.clears && !busy){ if (clearedAt[s.id] == null) clearedAt[s.id] = h; else if (h - clearedAt[s.id] > 30) add('error', 'world', `${s.name} was cleared but is still on the map more than a day later.`, where); } else if (busy) delete clearedAt[s.id]; } }
    const sprung = (g.realm.rivals ? g.realm.rivals.list : []).reduce((n, q) => n + (q.hist || []).filter(e => e.kind === 'ambush').length, 0);
    if (laid && !sprung && !(g.realm.feed || []).some(f => /ambush/.test(f.text))) add('warn', 'rivals', `Seed ${seed}: ${laid} ambushes laid, none sprung or lapsed with a word in the feed.`, 'src/sim/rivals.js');
    for (const f of g.realm.feed || []) for (const why of lineFaults(f.text)) if (/ambush|master|cave|crypt|lair|ruin/i.test(f.text)) add('warn', 'feed', `"${f.text.slice(0, 120)}": ${why}.`, `seed ${seed}`); }
  return out; }
