// The path's second step (iq-m5-319; the design "Path Second Step", signed off 18 Nov, P1 to P10 as recommended, B for
// P9): at level 40 every path grows into one higher form (src/sim/pathforms.js). The policing's pass:
//   data   every path has one form; its title and both skills' names unique against every skill, path, power and set;
//          every carried skill's kind one the fight already plays, never an always-on skill in a seat or in known(); the
//          form read from path and level only (none at 39, one at 40, the same for a rival's hero every time); the tight
//          rows ("BERSERKER · BLOODSWORN · LV 100") no wider than today's widest path's (165 units in the game's font);
//          each carried skill's cast with its own layers, release and impact, every skill an icon, every form a look on
//          the figure in the atlas, front and back; tips with a HOW for every form and skill, the handbook's page on the
//          callings telling of it; the talk hook's 'self:form' in every voice
//   sim    contracts with every path at level 47 at Grade V: every carried skill cast (those kept for a last stand or a
//          raise may wait), the always-on stats on the hero, the same twice; a guild whose heroes are past 40 (an old
//          save): the moment marked once at their next rest, one feed line each for the Company, a crowd in one line, the
//          dot on HEROES, nothing at 39; the summary model a little stronger with forms than without
// The canary: the same judge set against a broken table (two forms of one title, a carried skill of a kind the fight
// never plays, a look missing its back, a title too wide for the rows) must catch each (canary()).
//   node tools/police/pathstep319.mjs
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AREA = 'the path\'s second step (iq-m5-319)', AT = 'src/sim/pathforms.js';
export const WIDEST = 165;      // today's widest dungeon header: "BERSERKER · BLOODRAGER · LV 100" in the game's font (the design's measure)

/* the judge over a forms table: FORMS as sim/pathforms.js has it, and what to hold it against */
export async function judge(FORMS, o = {}){ const out = [], err = (t, at) => out.push(F('error', AREA, t, at || AT));
  const SK = await imp('src/sim/skills.js'), SU = await imp('src/sim/subclasses.js'), PW = await imp('src/sim/powers.js'), SD = await imp('src/sim/setdata.js'), FT = await imp('src/gfx/font.js');
  const SB = o.spells || (await imp('src/view/spellbook.js')), META = o.meta || (await imp('src/gfx/atlas-meta.js')).META;
  // one form a path, every path
  for (const p of Object.keys(SU.SUBS)) if (!FORMS[p]) err(`The path ${p} has no higher form.`);
  for (const p of Object.keys(FORMS)) if (!SU.SUBS[p]) err(`A higher form for a path that does not exist (${p}).`);
  // names unique against everything the hero can carry or wear
  const taken = new Map(), note = (n, w, mine) => { const k = String(n).toLowerCase(); if (taken.has(k) && (mine || taken.get(k).mine)) err(`"${n}" is used twice (${w} and ${taken.get(k).w}).`); else if (!taken.has(k)) taken.set(k, {w, mine}); };      // (only a form's names are held here: the older ones are as they were)
  for (const c in SK.SKILLS) for (const id in SK.SKILLS[c]) note(SK.SKILLS[c][id][0], id);
  for (const c in SK.RARE) for (const id in SK.RARE[c]) note(SK.RARE[c][id][0], id);
  for (const [p, S] of Object.entries(SU.SUBS)){ note(S[0], 'path ' + p); for (const [id, r] of Object.entries(S[4])) note(r[0], id); }
  for (const [id, P] of Object.entries(PW.POWERS || {})) if (P && P.name) note(P.name, 'power ' + id);
  for (const [id, S] of Object.entries(SD.SETS || {})) if (S && S.name) note(S.name, 'set ' + id);
  for (const [p, Fm] of Object.entries(FORMS)){ note(Fm[0], 'form ' + p, true); for (const [id, r] of Object.entries(Fm[2])) note(r[0], id, true); note(Fm[3].name, Fm[3].id, true); }
  // the kinds the fight plays: every kind a calling's, path's or rare skill already uses
  const kinds = new Set(); for (const c in SK.SKILLS) for (const r of Object.values(SK.SKILLS[c])) kinds.add(r[2]); for (const c in SK.RARE) for (const r of Object.values(SK.RARE[c])) kinds.add(r[3]); for (const S of Object.values(SU.SUBS)) for (const r of Object.values(S[4])) kinds.add(r[2]);
  for (const [p, Fm] of Object.entries(FORMS)){ const ids = Object.keys(Fm[2]);
    if (ids.length !== 1) err(`${Fm[0]} carries ${ids.length} skills: a form brings one to carry (P4).`);
    for (const [id, r] of Object.entries(Fm[2])){ if (!kinds.has(r[2])) err(`${Fm[0]}'s ${r[0]} is of a kind the fight never plays (${r[2]}).`); if (r[1] !== 40) err(`${r[0]} comes at level ${r[1]}, not 40.`);
      const L = SB.SPELLS[id]; if (!L) err(`${r[0]} (${id}) has no cast (view/spellbook.js SPELLS).`, 'src/view/spellbook.js'); else { if (!L[1].some(l => l[0] === 'sig')) err(`${r[0]}'s cast has no release and impact of its own (SIG).`, 'src/view/spellbook.js'); if (!L[1].some(l => l[0] === 'formsig')) err(`${r[0]}'s cast has no form sigil.`, 'src/view/spellbook.js'); } }
    if (!Fm[3] || !Fm[3].id || !Fm[3].st || !Fm[3].fk) err(`${Fm[0]} has no always-on skill.`); else if (!SB.SPELLS[Fm[3].id]) err(`${Fm[3].name} has no icon.`, 'src/view/spellbook.js');
    // the look: at least one layer, each with its back
    const key = 'pf_' + Fm[0].toLowerCase(), layers = [key, key + '_top'].filter(n => META[n]);
    if (!layers.length) err(`${Fm[0]} has no look on the figure (no ${key} or ${key}_top in the atlas).`, 'tools/art/forms319.py');
    for (const n of layers) if (!META[n + '_bk']) err(`${Fm[0]}'s look ${n} has no back (${n}_bk).`, 'tools/art/forms319.py');
    // the tight rows (P9, option B): the calling, the form in the path's place, the highest level
    const cls = Object.entries(SU.SUBS_OF).find(([, v]) => v.includes(p)); if (cls){ const w = FT.textWidth(`${cls[0].toUpperCase()}  ·  ${Fm[0].toUpperCase()}  ·  LV 100`);
      if (w > (o.widest || WIDEST)) err(`The dungeon header "${cls[0].toUpperCase()} · ${Fm[0].toUpperCase()} · LV 100" is ${w} units, wider than today's widest (${o.widest || WIDEST}).`, 'src/view/calling.js'); } }
  return out; }

/* the widest dungeon header a path makes today, in the game's font as the header draws it (its spaced separators): the
   design measured 165 with single spaces; a form is held to the same as the widest path */
export async function widestPath(){ const SU = await imp('src/sim/subclasses.js'), FT = await imp('src/gfx/font.js'); let w = 0;
  for (const [c, two] of Object.entries(SU.SUBS_OF)) for (const p of two) w = Math.max(w, FT.textWidth(`${c.toUpperCase()}  ·  ${SU.SUBS[p][0].toUpperCase()}  ·  LV 100`)); return w; }
export async function data(){ const out = [];
  const PF = await imp('src/sim/pathforms.js'), SK = await imp('src/sim/skills.js'), SU = await imp('src/sim/subclasses.js');
  { const w = await widestPath();
    out.push(F('info', AREA, `The widest path's dungeon header is ${w} units today; every form's held to ${Math.max(w, WIDEST)}.`, 'src/view/calling.js')); out.push(...await judge(PF.FORMS, {widest: Math.max(w, WIDEST)})); }
  const err = (t, at) => out.push(F('error', AREA, t, at || AT));
  // read from path and level only; never an always-on in a seat or in known()
  for (const [c, two] of Object.entries(SU.SUBS_OF)) for (const p of two){
    if (PF.formOf({cls: c, sub: p, lv: 39})) err(`A ${SU.SUBS[p][0]} of level 39 has a form.`);
    if (PF.formOf({cls: c, sub: p, lv: 40}) !== p) err(`A ${SU.SUBS[p][0]} of level 40 has no form.`);
    const h = {cls: c, sub: p, lv: 60}, K = SK.known(h), L = SK.loadout(h).map(q => q.id), O = PF.FORMS[p][3].id, X = Object.keys(PF.FORMS[p][2])[0];
    if (!K[O] || !SK.isPassive(O) || L.includes(O) || SK.loadoutSlots(h).some(z => z && z.id === O)) err(`${PF.FORMS[p][3].name} is not a known passive, or sits in a slot: an always-on skill is always on and takes no seat (iq-m5-318).`, 'src/sim/skills.js');
    if (!SK.fightSkills(h).some(q => q.id === O)) err(`${PF.FORMS[p][3].name} is not taken into the fight.`, 'src/sim/skills.js');
    if (PF.formOf({cls: c, sub: p, lv: 39}) || SK.known({cls: c, sub: p, lv: 39})[O]) err(`${PF.FORMS[p][3].name} is known at level 39.`, 'src/sim/skills.js');
    if (!K[X]) err(`A ${PF.FORMS[p][0]} does not know ${PF.FORMS[p][2][X][0]}.`, 'src/sim/skills.js');
    if (!L.includes(X)) err(`The Steward leaves ${PF.FORMS[p][2][X][0]} out of a ${PF.FORMS[p][0]}'s four.`, 'src/sim/skills.js');
    const S = SK.shownSkills(h, null).map(s => s.id); if (!S.includes(X) || !S.includes(O)) err(`${PF.FORMS[p][0]}'s skills are not both on the hero page.`, 'src/sim/skills.js'); }
  { const r = {cls: 'knight', lv: 50, name: 'Garr'}; const a = PF.formAny(r, 'Garr'), b = PF.formAny(Object.assign({}, r), 'Garr'); if (!a || a !== b) err('A rival guild\'s hero past 40 has no form, or a different one each time.'); }
  // tips with a HOW, the handbook, the talk
  { const TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), tip = k => TP.tipOf ? TP.tipOf(k) : TP.TIPS[k];
    for (const [p, Fm] of Object.entries(PF.FORMS)) for (const k of ['form:' + p, 'skill:' + Object.keys(Fm[2])[0], 'skill:' + Fm[3].id]){ const T = tip(k); if (!T || !T.how) err(`The tip ${k} is missing or has no HOW.`, 'src/view/tips.js'); }
    if (!tip('pathForm')) err('No tip for higher forms (pathForm).', 'src/view/tips.js');
    const page = (HB.HANDBOOK || []).find(q => q.id === 'callings'); if (!page || !/higher form/.test(JSON.stringify(page))) err('The handbook\'s page on the callings does not tell of the higher forms.', 'src/view/handbook.js'); }
  { const TH = await imp('src/sim/talkhook.js'); await imp('src/sim/talklines.js'); const B = TH.KIND_LINES['self:form'];
    if (!B) err('The talk hook has no lines for a hero grown into their form (self:form).', 'src/sim/talklines/guildheroes.js');
    else for (const v of TH.VOICE_KEYS){ if (!(B.say && B.say[v] && B.say[v].length)) err(`No word in the ${v} voice for a hero grown into their form.`, 'src/sim/talklines/guildheroes.js'); if (!(B.ex && B.ex[v] && B.ex[v].length)) err(`No exchange in the ${v} voice for a hero grown into their form.`, 'src/sim/talklines/guildheroes.js'); } }
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `${Object.keys(PF.FORMS).length} higher forms, each its own title, two skills, cast, icons and look front and back.`, AT));
  return out; }

const D2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function pressed(run, id){ const h = run.heroes.find(q => (q.skills || []).some(z => z.id === id && !(z.cdT > 0))); if (!run.inFight || !h || h.downed || h.skG > 0) return;
  for (const a of run.heroes) if (a !== h && !a.downed && D2(a, h) > 2.2 && D2(a, h) < 6.5 && a.hp > a.maxHp*.4 && run.foes.some(f => f.hp > 0 && f.alive !== false && D2(f, a) < 1.6)){ a.hp = a.maxHp*.4; return; } }
/* a contract with a party of formed heroes at Grade V; the skills cast */
/* (press: a skill id. The moment a pull to safety waits for is brought about: once it is ready in a fight, a friend with a
   foe on them is badly hurt; the contract stops at the cast) */
async function contract(party, seed, press){ const RN = await imp('src/sim/run.js'), RE = await imp('src/sim/realm.js');
  const site = RE.SITES.filter(s => s.grade === 5 && !s.dyn)[seed % 3]; const run = RN.newRun({seed, site: site.id, level: site.level, grade: 5, floors: 3, party: party.map(p => Object.assign({lv: site.level}, p))});
  const cast = {}; let n = 0; while (run.state === 'run' && n < 120000 && !(press && cast[press])){ if (press) pressed(run, press); RN.step(run); n++; for (const e of run.events) if (e.type === 'skill' && e.sid && e.sid.startsWith('x_')) cast[e.sid] = (cast[e.sid] || 0) + 1; run.events.length = 0; }
  return {run, cast}; }
export async function sim(){ const out = [], err = (t, at) => out.push(F('error', AREA, t, at || AT));
  const PF = await imp('src/sim/pathforms.js'), SU = await imp('src/sim/subclasses.js'), G = await imp('src/sim/guild.js'), AW = await imp('src/sim/away.js');
  // every carried skill cast, the always-on on the hero, the same twice
  const lines = [['knight', 'paladin', 'ranger', 'cleric'], ['berserker', 'rogue', 'mage', 'bard'], ['warlock', 'cleric', 'knight', 'ranger']], cast = {}; let first = null;
  try {
    for (let pass = 0; pass < 2; pass++) for (const [li, L] of lines.entries()){ const party = L.map((c, i) => ({name: 'H' + i + c, cls: c, sub: SU.SUBS_OF[c][pass]}));
      const {run, cast: C} = await contract(party, 5000 + li*7 + pass*31); for (const [k, v] of Object.entries(C)) cast[k] = (cast[k] || 0) + v;
      for (const h of run.heroes){ const p = PF.formOf(h); if (p && !h.fk) err(`${h.name}, a ${PF.FORMS[p][0]}, fights without their always-on skill.`, 'src/sim/run.js'); }
      if (!first) first = {party, seed: 5000 + li*7 + pass*31, gold: run.gold, t: run.t, won: run.result && run.result.won}; }
  } catch (e) { out.push(setupFail(AREA, 'a contract with the forms threw: ' + e.message, 'src/sim/run.js')); return out; }
  const waits = new Set(['last', 'raise', 'beacon']);      // (a last stand, a raise and a heal on the brink wait for their moment)
  /* a skill that waits on the foes standing close (a ring of two or more) may miss its moment in one contract by the seed's
     luck: its line plays one more before it counts as never cast (iq-m5-347: Black Covenant missed one seed's floors) */
  try { for (let pass = 0; pass < 2; pass++) for (const [li, L] of lines.entries()){ const party = L.map((c, i) => ({name: 'H' + i + c, cls: c, sub: SU.SUBS_OF[c][pass]}));
      if (!party.some(p => { const Fm = PF.FORMS[p.sub]; return Fm && Object.entries(Fm[2]).some(([id, r]) => !cast[id] && !waits.has(r[2])); })) continue;
      const {cast: C} = await contract(party, 5000 + li*7 + pass*31 + 1); for (const [k, v] of Object.entries(C)) cast[k] = (cast[k] || 0) + v; } }
  catch (e) { out.push(setupFail(AREA, 'a contract with the forms threw: ' + e.message, 'src/sim/run.js')); return out; }
  /* a pull to safety (the Starseer's, since the skills rework) waits for a friend badly hurt with a foe on them, which many
     contracts never bring about: if its line's two had none, the moment is made, and it must be cast (448) */
  try { for (let pass = 0; pass < 2; pass++) for (const [li, L] of lines.entries()){ const party = L.map((c, i) => ({name: 'H' + i + c, cls: c, sub: SU.SUBS_OF[c][pass]}));
      for (const p of party) for (const [id, r] of Object.entries((PF.FORMS[p.sub] || [])[2] || {})) if (r[2] === 'rescue' && !cast[id]){ const {cast: C} = await contract(party, 5000 + li*7 + pass*31, id); if (C[id]) cast[id] = C[id]; } } }
  catch (e) { out.push(setupFail(AREA, 'a contract with the forms threw: ' + e.message, 'src/sim/run.js')); return out; }
  for (const Fm of Object.values(PF.FORMS)) for (const [id, r] of Object.entries(Fm[2])) if (!cast[id] && !waits.has(r[2])) err(`${r[0]} (the ${Fm[0]}'s) was never cast in its line's contracts at Grade V.`, 'src/sim/run.js');
  { const again = await contract(first.party, first.seed); if (again.run.gold !== first.gold || again.run.t !== first.t) err('A contract with the forms does not play the same twice.', 'src/sim/run.js'); }
  // an old save past 40: the moment once at their next rest; a crowd in one line; the dot; nothing at 39
  { const g = G.newGuild(), CO = await imp('src/sim/company.js'); CO.fixCompany(g); const names = Object.keys(g.heroes); if (names.length < 4){ out.push(setupFail(AREA, 'a new guild has fewer than four heroes', 'src/sim/guild.js')); return out; }
    for (const n of names){ const h = g.heroes[n]; h.lv = 45; h.sub = h.sub || (SU.SUBS_OF[h.cls] || [])[0]; }
    const extra = []; for (let i = 0; i < 6; i++){ const n = 'Extra' + i; g.heroes[n] = {cls: 'knight', lv: 41, sub: 'guardian', traits: [], gear: {}, xp: 0}; extra.push(n); }
    g.heroes.Young = {cls: 'mage', lv: 39, sub: 'pyromancer', traits: [], gear: {}, xp: 0};
    if (g.realm) g.realm.trip = null; const f0 = (g.realm.feed || []).length; PF.formsHour(g); const added = (g.realm.feed || []).slice(f0);
    const co = (g.company && g.company.members) || [];
    for (const n of co) if (!added.some(f => f.text.startsWith(n + ' '))) err(`${n} grew into their form and the feed did not say so.`);
    if (added.length > co.length + 1) err(`${added.length} feed lines for one hour's forms: a crowd of others goes in one line.`);
    if (g.heroes.Young.formSeen) err('A hero of level 39 was marked as grown into their form.');
    const f1 = g.realm.feed.length; PF.formsHour(g); if (g.realm.feed.length !== f1) err('The moment of a form was told twice.');
    if (!PF.formWaiting(g, () => false).some(n => co.includes(n))) err('No dot on HEROES for a Company hero grown into their form.', 'src/view/waits.js');
    if (PF.formWaiting(g, () => false).some(n => extra.includes(n))) err('A dot on HEROES for each of a crowd of heroes grown into their forms at once.', 'src/view/waits.js'); }
  // the summary model: a little stronger with forms
  { const party = [{cls: 'knight', lv: 50, sub: 'guardian', gear: {}}, {cls: 'cleric', lv: 50, sub: 'oracle', gear: {}}]; const a = AW.strength(party, 50); PF.FORM_TUNE.on = false; const b = AW.strength(party, 50); PF.FORM_TUNE.on = true;
    if (!(a > b)) err('The summary model reads a party in its forms no stronger than without.', 'src/sim/away.js'); }
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `Six contracts at Grade V: ${Object.keys(cast).length} of 18 carried skills cast (${Object.values(cast).reduce((s, v) => s + v, 0)} casts), the same twice; the moment marked once at rest.`, AT));
  return out; }

/* the canary: broken tables the judge must catch, and the real one it must pass */
export async function canary(){ const PF = await imp('src/sim/pathforms.js'), META = (await imp('src/gfx/atlas-meta.js')).META, cp = () => JSON.parse(JSON.stringify(PF.FORMS));
  const bad = [], wide = Math.max(WIDEST, await widestPath());
  { const T = cp(); T.ravager[0] = T.guardian[0]; bad.push([T, {}]); }      // two forms of one title
  { const T = cp(); const id = Object.keys(T.skald[2])[0]; T.skald[2][id][2] = 'sonicboom'; bad.push([T, {}]); }      // a kind the fight never plays
  { const T = cp(); const m = Object.assign({}, META); delete m.pf_ironwall_bk; bad.push([T, {meta: m}]); }      // a look with no back
  { const T = cp(); T.minstrel[0] = 'Songweaverofthegreatnorthernhalls'; bad.push([T, {}]); }      // too wide for the rows
  for (const [T, o] of bad) if (!(await judge(T, Object.assign({widest: wide}, o))).some(f => f.sev === 'error')) return false;
  return !(await judge(PF.FORMS, {widest: wide})).some(f => f.sev === 'error'); }

if (import.meta.url === `file://${process.argv[1]}`){ if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  for (const f of [...await data(), ...await sim()]) console.log(f.sev.toUpperCase(), f.text); console.log('canary', await canary() ? 'caught' : 'MISSED'); }
