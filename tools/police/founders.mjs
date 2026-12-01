// The founders' signature moments (1 Dec, signed off by the user): each founder's own moment fires as written, never on
// anyone else, and grows at 40 and at 80.
//   data   each moment's tiers by level (I, II at 40, III at 80); never on a recruit, an ally, a rival's hero or a raider
//          who happens to share a name; every moment the sim fires drawn (view/founderfx.js FMFX) with its own icon,
//          no two icons alike; Mira's five poses painted; the tips with a HOW, the handbook page, the talk bank
//   sim    each hook on a small fight laid out by hand: the Saving Shot once a fight (twice from 40), Unbroken once a floor
//          (once a fight from 40), Last Light at 80 only, the Call with its ward and None Fall Today at 80, Brynja's
//          friends' fury at 80, the Word that Opens once a floor, War-Song; a real contract of the founders fires
//          moments, the same party under other names fires none
// The canary: a moment given to anyone with the name must be caught (canary()).
// Run on its own: node tools/police/founders.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A = {log(){}, the: n => n, los: () => true, say(){}, open: () => true};
const hero = (name, cls, lv, x, o) => Object.assign({id: name.length*7 + x, name, cls, lv, x, y: 5, alive: true, downed: false, team: 0, hp: 100, maxHp: 100, buffs: []}, o || {});
const foe = (id, x, o) => Object.assign({id, name: 'a ghoul', x, y: 5, alive: true, team: 1, hp: 100, maxHp: 100}, o || {});
const fight = heroes => ({t: 10, fightNo: 1, floorIdx: 0, events: [], heroes, foes: [foe(901, 6)], tac: {plan: {focus: 901}}, famB: {}});

export function momentFaults(FM){
  const out = [], bad = (what, where) => out.push(F('error', 'logic', what, where || 'src/sim/founders.js'));
  for (const [name, cls] of [['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Brann', 'paladin']]){
    for (const [lv, t] of [[1, 1], [39, 1], [40, 2], [79, 2], [80, 3], [100, 3]]){ const m = FM.momentOf({name, cls, lv}); if (!m || m.tier !== t) bad(`${name} at level ${lv}: moment ${m ? 'tier ' + m.tier : 'missing'}, not tier ${t}.`); }
    for (const o of [{ally: true}, {rival: true}, {guild: 'the Gilded Horn'}, {raider: true}, {team: 1}, {npc: true}]) if (FM.momentOf(Object.assign({name, cls, lv: 50}, o))) bad(`${name} with ${Object.keys(o)[0]} has a founder's moment: never on anyone else.`); }
  for (const n of ['Halvard', 'Wrenna', 'brann', 'Odrin Vale']) if (FM.momentOf({name: n, cls: 'knight', lv: 90})) bad(`${n}, not a founder, has a founder's moment.`);
  return out; }

export async function data(){
  const FM = await imp('src/sim/founders.js'), FX = await imp('src/view/founderfx.js'), MI = await imp('src/view/mira.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js');
  const out = momentFaults(FM), bad = (what, where) => out.push(F('error', 'ui', what, where));
  const fired = ['dive', 'saving', 'lastlight', 'read', 'word', 'unravel', 'unbroken', 'fury', 'call', 'none'];
  for (const m of fired){ if (!FX.FMFX[m]) bad(`The moment ${m} has no cast drawn.`, 'src/view/founderfx.js FMFX'); if (!FM.FM_SAY[m]) out.push(F('error', 'language', `The moment ${m} has no words.`, 'src/sim/founders.js FM_SAY')); }
  const seen = new Map(); for (const k of FX.FM_ICONS.concat()){ const P = FX.iconPixels(k), key = [...P].join(';'); if (P.size < 100) bad(`The icon ${k} is nearly empty.`, 'src/view/founderfx.js ICONS'); if (seen.has(key)) bad(`The icons ${k} and ${seen.get(key)} are the same.`, 'src/view/founderfx.js ICONS'); seen.set(key, k); }
  for (const m of fired.concat(['warsong'])) if (!FX.FM_ICONS.includes(m)) bad(`The moment ${m} has no icon of its own.`, 'src/view/founderfx.js ICONS');
  for (const p of ['perch', 'glide', 'up', 'down', 'stoop']){ if (!MI.MIRA_POSES.includes(p)){ bad(`Mira has no ${p} pose.`, 'src/view/mira.js'); continue; } for (const fl of [false, true]){ const P = MI.paintPose(p, fl); if (P.length < 40) bad(`Mira's ${p} pose${fl ? ' (left)' : ''} paints ${P.length} pixels.`, 'src/view/mira.js'); if (P.some(([, , c]) => /^#0{6}$/i.test(c))) bad(`Mira's ${p} pose uses pure black.`, 'src/view/mira.js'); } }
  for (const k of Object.values(FM.MOMENTS).map(M => 'moment:' + M.key).concat(['founders'])){ const t = TP.tipOf(k); if (!t || !t.what || !t.how) out.push(F('error', 'language', `The tip '${k}' is missing or has no HOW.`, 'src/view/tips.js')); }
  { const P = (HB.HANDBOOK || []).find(p => p.id === 'founders'); if (!P) out.push(F('error', 'language', 'No handbook page for the founders\' moments.', 'src/view/handbook.js')); }
  { const T = (TB.TOPICS || []).find(t => t.id === 'founder_moment'), FE = (TB.FEATURES || {})['founders-moments']; if (!T || !FE) out.push(F('error', 'language', 'No talk for the founders\' moments (the talk bank\'s founder_moment).', 'src/sim/talkbank.js')); }
  return out; }

export async function sim(){
  const FM = await imp('src/sim/founders.js'), out = [], bad = what => out.push(F('error', 'logic', what, 'src/sim/founders.js'));
  // the Saving Shot: once a fight at level 1, twice from 40; never for herself; the blow undone and the attacker pinned
  for (const [lv, cap] of [[1, 1], [40, 2], [80, 2]]){ const W = hero('Wren', 'ranger', lv, 2), B = hero('Brann', 'paladin', lv, 5), run = fight([W, B]), f = run.foes[0]; let n = 0;
    for (let i = 0; i < 4; i++){ B.hp = -20; if (FM.fmSave(run, B, 30, f, A)) n++; }
    if (n !== cap) bad(`The Saving Shot at level ${lv} fired ${n} times in a fight, not ${cap}.`); if (!(f.stunT > run.t)) bad('The Saving Shot left its attacker unpinned.');
    run.fightNo = 2; B.hp = -20; if (!FM.fmSave(run, B, 30, f, A)) bad('The Saving Shot did not come back in the next fight.'); if (B.hp !== 10) bad(`The Saving Shot left the friend at ${B.hp}, not where they stood before the blow.`);
    W.hp = -5; const r2 = fight([hero('Wren', 'ranger', lv, 2)]); r2.heroes[0].hp = -5; if (FM.fmSave(r2, r2.heroes[0], 30, r2.foes[0], A)) bad('Wren\'s Saving Shot saved herself.'); }
  { const W = hero('Wren', 'ranger', 80, 2, {ally: true}), B = hero('Brann', 'paladin', 80, 5), run = fight([W, B]); B.hp = -1; if (FM.fmSave(run, B, 30, run.foes[0], A)) bad('An ally named Wren loosed the Saving Shot.'); }
  // Unbroken: once a floor, once a fight from 40
  for (const [lv, perFloor] of [[1, true], [40, false]]){ const Y = hero('Brynja', 'berserker', lv, 5), run = fight([Y]); let n = 0;
    for (let i = 0; i < 3; i++){ Y.hp = -3; if (FM.fmSave(run, Y, 30, run.foes[0], A)){ n++; if (!(Y.hp > 0 && Y.deathless > run.t)) bad('Unbroken left her down or with no moment on her feet.'); } } if (n !== 1) bad(`Unbroken at level ${lv} held ${n} times in one fight on one floor, not once.`);
    run.fightNo = 2; Y.hp = -3; const a = FM.fmSave(run, Y, 30, run.foes[0], A); if (perFloor ? a : !a) bad(`Unbroken at level ${lv} ${perFloor ? 'came back in a second fight on the same floor' : 'did not come back in the next fight'}.`);
    run.floorIdx = 1; run.fightNo = 3; Y.hp = -3; if (!FM.fmSave(run, Y, 30, run.foes[0], A)) bad(`Unbroken at level ${lv} did not come back on the next floor.`); }
  // Last Light: at 80 only, only while she is the last standing
  for (const [lv, want] of [[79, false], [80, true]]){ const W = hero('Wren', 'ranger', lv, 2), B = hero('Brann', 'paladin', lv, 5, {downed: true}), run = fight([W, B]);
    if (FM.fmCrit(run, W, 'shot') !== want) bad(`Last Light at level ${lv}: ${want ? 'no' : 'a'} critical with Wren the last standing.`); B.downed = false; if (FM.fmCrit(run, W, 'shot')) bad('Last Light with a friend still standing.'); }
  // the Call: a broken line steadies and wards; None Fall Today at 80
  for (const [lv, none] of [[1, false], [80, true]]){ const B = hero('Brann', 'paladin', lv, 4), a = hero('Odrin', 'mage', lv, 5, {hp: 20, shaken: true}), b = hero('Wren', 'ranger', lv, 6, {hp: 20}), run = fight([B, a, b]);
    FM.fmTick(run, run.heroes, run.foes, A); if (a.shaken) bad(`The Call at level ${lv} left a shaken friend shaken.`); if (!(a.ward > 0)) bad(`The Call at level ${lv} gave no ward.`);
    if (none !== !!(a.deathless > run.t)) bad(`None Fall Today at level ${lv}: ${none ? 'missing' : 'there before 80'}.`); const w0 = a.ward; FM.fmTick(run, run.heroes, run.foes, A); if (a.ward !== w0) bad('The Call came twice in one fight.'); }
  // Brynja downed at 80: her friends surge; at 79 nothing
  for (const [lv, want] of [[79, 0], [80, 1]]){ const Y = hero('Brynja', 'berserker', lv, 5, {downed: true}), a = hero('Wren', 'ranger', lv, 6), run = fight([Y, a]); FM.fmDowned(run, Y, A); if ((a.buffs || []).filter(q => q.fury).length !== want) bad(`Brynja downed at level ${lv}: her friends' fury ${want ? 'missing' : 'there before 80'}.`); }
  // the Word that Opens: once a floor, only rune doors, wards and riddles
  { const O = hero('Odrin', 'mage', 1, 5), run = fight([O]); if (FM.fmWord(run, {kind: 'levers'})) bad('The Word opened levers.'); if (!FM.fmWord(run, {kind: 'runes'})) bad('The Word did not open a rune door.'); if (FM.fmWord(run, {kind: 'seal'})) bad('The Word opened twice on one floor.'); run.floorIdx = 1; if (!FM.fmWord(run, {kind: 'riddle'})) bad('The Word did not come back on the next floor.'); }
  // War-Song while she rages; Odrin's lore from 40 against a finished chapter
  { const Y = hero('Brynja', 'berserker', 1, 5, {rage: 3}), a = hero('Wren', 'ranger', 1, 6), run = fight([Y, a]); if (!(FM.fmDealt(run, a, run.foes[0]) > 0)) bad('War-Song gave a friend near her nothing.'); Y.rage = 0; if (FM.fmDealt(run, a, run.foes[0])) bad('War-Song without her rage.'); }
  { for (const [lv, want] of [[39, false], [40, true]]){ const O = hero('Odrin', 'mage', lv, 5), run = fight([O]); run.famB = {undead: {b: .1, loot: .1}}; run.foes[0].k = {fam: 'undead'}; if ((FM.fmDealt(run, O, run.foes[0]) > 0) !== want) bad(`Odrin's lore at level ${lv} against a finished chapter: ${want ? 'nothing' : 'already'}.`); } }
  // a real contract: the founders fire moments; the same party under other names fires none
  { const R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), site = RL.SITES.find(s => s.grade === 3 && !s.dyn && !s.north), G = RL.GRADES[3];
    for (const [names, want] of [[['Brann', 'Wren', 'Odrin', 'Brynja'], true], [['Halvard', 'Corwin', 'Edda', 'Sigrun'], false]]){
      const party = names.map((name, i) => ({name, cls: ['paladin', 'ranger', 'mage', 'berserker'][i], lv: site.level})), run = R.newRun({seed: 3456, level: site.level, grade: 3, floors: 2, finalBoss: G.final, deathmark: G.deathmark, lts: ['gravecaller'], party});
      let n = 0; while (!run.result && run.t < 4000){ R.step(run); for (const e of run.events) if (e.type === 'founder') n++; }
      if (want && !n) bad('A contract of the four founders fired no moment.'); if (!want && n) bad(`A party of others fired ${n} founders' moments.`); } }
  return out; }

/* a moment given to anyone who shares a founder's name must be caught */
export async function canary(){ const FM = await imp('src/sim/founders.js'); const loose = Object.assign({}, FM, {momentOf: h => h && FM.MOMENTS[h.name] ? {tier: FM.tierOf(h)} : null}); return momentFaults(loose).length > 0; }
if (import.meta.url === `file://${process.argv[1]}`) Promise.all([data(), sim()]).then(([a, b]) => { const f = a.concat(b); for (const x of f) console.log(x.sev, x.text); console.log(f.filter(x => x.sev === 'error').length ? `${f.length} faults` : 'the founders\' moments hold'); });
