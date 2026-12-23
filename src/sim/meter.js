/* The fight's meter (the owner, 14 Dec: "also for all battles like dungeons to have a temporary DPS/Healer rank like hunts
   do, then a summary at the end of the dungeon. it'll be useful for solo company runs and when we invite others. for Hunts
   or build dungeons, top 10 DPS if 4 or more squads"). Every run (a contract's floors, a scene, a raid) keeps one tally:
     - run.tal {d, h, t, g}: by unit id, the harm a hero did to the other side (d), the healing they gave (h), the harm they
       took (t); g the guild of a scene's allied hero (newScene has no h.ally: kept here so nothing else reads it).
       Fed by sim/run.js hurt (talHurt, the blow as it lands, never past the health left) and each step's heal events
       (talHeals, read before they are cleared). Plain number maps: nothing kept a blow but the entry.
     - run.talAt: the tally as a fight began (talFight), so the live meter shows this fight; run.talEnd: when it ended,
       for the meter's linger.
   Read only: no die drawn, nothing the fight reads, so every outcome, stream and seed is exactly as without it (METER.on
   false turns it off for the checks' comparison, tools/police/meter407.mjs). The Master Emeritus is ranked in a raid (the
   hall's defence, a coalition's ride) like anyone else in it (422, the user, 23 Dec: "don't see him or see him listed in the damage rankings ever"),
   nowhere else.
   The summary (meterOut) rides on the run's result: names and numbers, top few, never a blow's log. */
export const METER = {on: true, top: 5, many: 10, manyAt: 4, heal: 3, took: 2, linger: 6, keep: 3};

const fresh = () => ({d: {}, h: {}, t: {}, s: {}, g: {}});
export const talOf = run => run.tal || (run.tal = fresh());
/* a hero-like unit: the Company's side (team 0) or a hero of a guild raiding (hh) */
const heroish = u => !!u && (u.team === 0 || !!u.hh);
/* a blow as it lands (sim/run.js hurt): n the health it takes; soak what ward, armour, a raised shield and the like took
   off it first (15 Dec: a hero's blows taken are the whole blow aimed at them, n + soak, with the soaked part kept
   beside it, so a well-armoured tank no longer looks light) */
export function talHurt(run, src, tgt, n, soak){ n = n > 0 ? n : 0; soak = soak > 0 ? soak : 0; if (!METER.on || !(n + soak > 0)) return; const T = run.tal || (run.tal = fresh());
  if (n > 0 && heroish(src) && src.team !== tgt.team) T.d[src.id] = (T.d[src.id] || 0) + n;
  if (heroish(tgt) && (!src || src.team !== tgt.team)){ T.t[tgt.id] = (T.t[tgt.id] || 0) + n + soak; if (soak){ const S = T.s || (T.s = {}); S[tgt.id] = (S[tgt.id] || 0) + soak; } } }
/* the last step's healing: every heal a hero gave a hero of their side (themselves too) */
export function talHeals(run){ if (!METER.on || !run.events.length) return; let T = null;
  for (const e of run.events){ if (e.type !== 'heal' || e.src == null || !(e.n > 0)) continue;
    const by = unitOf(run, e.src); if (!heroish(by)) continue; const to = e.id === e.src ? by : unitOf(run, e.id); if (!heroish(to) || to.team !== by.team) continue;
    T = T || run.tal || (run.tal = fresh()); T.h[by.id] = (T.h[by.id] || 0) + e.n; } }
const unitOf = (run, id) => { for (const h of run.heroes) if (h.id === id) return h; if (run.raid) for (const f of run.foes) if (f.id === id) return f; return null; };
/* a fight begins: the tally as it stood, so the meter reads this fight alone */
export function talFight(run){ if (!METER.on) return; const T = talOf(run); run.talAt = {d: Object.assign({}, T.d), h: Object.assign({}, T.h), t: Object.assign({}, T.t), s: Object.assign({}, T.s)}; run.talEnd = null; }
export function talFightEnd(run){ if (METER.on) run.talEnd = run.t; }
/* a scene's hero from another guild (its party's ally id) */
export function talGuild(run, id, ally){ if (ally != null) talOf(run).g[id] = ally; }

/* how many parties stand in it: a scene's own word (a hunt's foe carries partiesOf, sim/hunts.js), else the Company and
   each guild beside it; a scene with no word, by heads (a party of about five) */
export function partiesIn(run){ if (run.talN) return run.talN; const ids = new Set(); let ours = 0;
  for (const h of run.heroes){ const a = h.sq != null ? null : h.ally != null ? h.ally : run.tal && run.tal.g[h.id] != null ? run.tal.g[h.id] : null; if (a == null){ if (!h.emeritus) ours++; } else ids.add(a); }
  return Math.max(1, run.scene ? Math.round(ours/5) : 1) + ids.size; }
export const topOf = run => partiesIn(run) >= METER.manyAt ? METER.many : METER.top;
/* which side a unit stands on: null the guild's own, else {id, name} of another guild */
export function sideOf(run, u){
  if (run.raid){ const R = run.raid, mine = R.ours ? !!u.hh : u.team === 0; if (mine && u.ally == null) return null;
    if (mine) return {id: u.ally, name: u.guild || null}; const H = R.ours ? R.host || {} : R.rival || {}; return {id: H.id != null ? H.id : 'them', name: H.name || null}; }
  if (u.sq != null) return null;      /* (one of the guild's own squads in a guild raid's wing) */
  if (u.ally != null) return {id: u.ally, name: u.guild || null};
  const g = run.tal && run.tal.g[u.id]; return g != null ? {id: g, name: null} : null; }

/* the meter as it reads now: {dmg, heal, took (each [{id, name, v, side}], most first), guilds ([{id, name, ours, d, h, t}]
   when another guild stood in it), parties, top}; o.fight: this fight alone (since talFight) */
export function meterOf(run, o){ const T = run.tal; if (!T) return null; const A = o && o.fight ? run.talAt : null, units = new Map();
  for (const h of run.heroes) units.set(h.id, h); if (run.raid) for (const f of run.foes) if (f.hh) units.set(f.id, f);
  const G = new Map(), gk = s => s ? 'g:' + s.id : 'ours';
  const list = (M, B, key) => { const out = []; for (const id in M){ const v = M[id] - (B ? B[id] || 0 : 0); if (!(v >= 1)) continue; const u = units.get(+id); if (!u || (u.emeritus && !run.raid)) continue;
      const side = sideOf(run, u), k = gk(side); let q = G.get(k); if (!q){ q = {id: side ? side.id : null, name: side ? side.name : null, ours: !side, d: 0, h: 0, t: 0}; G.set(k, q); } if (!q.name && side && side.name) q.name = side.name; q[key] += v;
      out.push({id: +id, name: u.name, v: Math.round(v), side}); }
    return out.sort((a, b) => b.v - a.v || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)); };
  const dmg = list(T.d, A && A.d, 'd'), heal = list(T.h, A && A.h, 'h'), took = list(T.t, A && A.t, 't');
  for (const r of took){ const v = ((T.s || {})[r.id] || 0) - (A && A.s ? A.s[r.id] || 0 : 0); r.soak = v >= 1 ? Math.round(v) : 0; }      /* (the part of each whole blow taken that was soaked) */
  const guilds = G.size > 1 ? [...G.values()].map(q => Object.assign(q, {d: Math.round(q.d), h: Math.round(q.h), t: Math.round(q.t)})).sort((a, b) => (b.ours - a.ours) || b.d - a.d) : [];
  return {dmg, heal, took, guilds, parties: partiesIn(run), top: topOf(run)}; }

/* what the result keeps (sim/run.js finish, finishScene, finishRaid): names and numbers, the top few of each */
export function meterOut(run){ const M = meterOf(run); if (!M || !(M.dmg.length || M.heal.length || M.took.length)) return null;
  const row = r => r.side ? [r.name, r.v, r.side.name || null] : [r.name, r.v];
  return {dmg: M.dmg.slice(0, M.top).map(row), heal: M.heal.slice(0, METER.keep).map(row), took: M.took.slice(0, METER.keep).map(row), soak: M.took.slice(0, METER.keep).map(r => r.soak || 0),
    guilds: M.guilds.map(q => ({id: q.id, name: q.name, ours: q.ours, d: q.d, h: q.h, t: q.t})), parties: M.parties,
    tot: {d: sumOurs(M.dmg), h: sumOurs(M.heal), t: sumOurs(M.took), s: M.took.reduce((a, r) => a + (r.side ? 0 : r.soak || 0), 0)}}; }      /* (the owner, 15 Dec: "a total at the end of the dungeon too": our heroes' whole-run totals, every hero counted, not only the top) */
const sumOurs = L => L.reduce((a, r) => a + (r.side ? 0 : r.v), 0);

/* the feed's one line at a contract's end (sim/guild.js settle): who did the most harm, who kept them standing */
export function mvpLine(S, where){ if (!S) return null; const d = (S.dmg || [])[0], h = (S.heal || [])[0], t = (S.took || [])[0], first = n => String(n).split(' ')[0];
  if (!d) return null; let s = `${first(d[0])} did the most harm in ${where}`;
  if (h && h[0] !== d[0]) s += `; ${first(h[0])} kept them standing`;
  else if (t && t[0] !== d[0]) s += `; ${first(t[0])} took the most blows`;
  return s + '.'; }

/* the meter's tips (view/tips.js addTips; the handbook's page on contracts, view/handbook.js KEY_PAGE) */
export const METER_TIPS = {
  fightMeter: {title: 'The fight\'s meter', forWhat: 'Shows who is carrying the fight while it plays: the harm done, the healing given and the blows taken.',
    what: 'In every fight (a dungeon\'s rooms, a hunt, a road scene, a raid) a small table at the right lists the five who have done the most harm. Opened, it ranks the harm done (the top ten when four parties or more stand in it), the best healers and who took the most blows (the whole blows aimed at them, with the part their ward, armour and shield blocked under each). Our heroes are in gold, other guilds\' in their colour, with each guild\'s totals when another guild is there. In a dungeon it stays up from entering to leaving and counts the whole run, its first line saying which fight this is; elsewhere it goes once the fight is over.',
    how: 'Nothing to do: it fills itself. Tap it to open the whole table and tap again to close it; HIDE at the foot of the whole table puts it away, and METER brings it back. The whole contract\'s summary is on the card at its end.'},
  meterTook: {title: 'Took the blows', forWhat: 'Shows who stood in front and how well their protection held.',      /* (412, the user 19 Dec: "what does soaked mean btw") */
    what: 'The first number beside each hero is every blow aimed at them in the fight, before any protection. The "blocked" number under it is the part of those that their ward, armour and shield took off, so the hero only felt the rest.',
    how: 'Better armour, a shield and warding skills raise the blocked share. Tap the meter\'s head to hide it, METER to bring it back.'},
  runTally: {title: 'The contract\'s summary', forWhat: 'Who did the most across the whole contract, for a solo run or one with other guilds.',
    what: 'At a contract\'s end its card gives the whole run\'s totals (harm done, healing given and blows taken by our heroes), then the same lists the meter ended on: the most harm, the healers and who took the blows, with each guild\'s totals when other guilds came. The feed keeps one line of it.',
    how: 'Nothing to do: every fight inside adds to it. Read it on the card when the contract ends.'}};
