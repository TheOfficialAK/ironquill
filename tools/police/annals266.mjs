// Checks for iq-m5-266: Charter presets and the Guild's Annals (the user, 11 Nov).
//   data   every preset sets only the Charter's own dials, with values the Charter knows, at most three edicts and no two
//          that clash; applying one never touches the GEAR switch, a piece the player chose (pinned, kept for a hero),
//          seats 5 and 6, the build queue, a pursued quest or the Heat dial and its bars; the row reads the preset at
//          once and YOUR OWN once a dial is changed by hand; tips with a HOW and a handbook page for each
//   sim    a guild played three months writes one page a month, numbered in order and never twice; the same seed writes
//          the same pages; the words never count what the design hides, never say "the Godhand", never show a raw
//          value, and every line wraps to the sheet's width; an older save with no Annals gets its first page written
//          afterwards and labelled so; the trim shortens only pages past the newest sixty; the Annals sheet and the
//          talk bank's two situations are there
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const A = 'presets and Annals', at = 'src/sim/presets.js', an = 'src/sim/annals.js';

export async function data(){
  const out = [], G = await imp('src/sim/guild.js'), P = await imp(at), T = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  const VALID = {temperament: ['Bold', 'Steady', 'Careful'], purse: ['Arm', 'Build', 'Save'], care: ['Push', 'Balanced', 'Protect'], stewardBuilds: [true, false], quests: ['all', 'paid', 'none'], feasts: [true, false], epics: ['ask', 'never'], callSquads: [true, false], finder: ['off', 'you', 'steward']};
  const EDICTS = ['servants', 'leader', 'cleric', 'interrupts', 'search', 'nosearch', 'potions', 'doors', 'casters'], CLASH = [['servants', 'leader'], ['search', 'nosearch']];
  if (P.PRESETS.length < 3 || P.PRESETS.length > 5) out.push(F('error', A, `${P.PRESETS.length} presets; three to five were asked for.`, at));
  for (const p of P.PRESETS){
    for (const k of Object.keys(p.set)) if (!(k in P.DIALS)) out.push(F('error', A, `${p.name} sets ${k}, which is not one of the Charter's dials.`, at));
    for (const k of Object.keys(P.DIALS)) if (!(k in p.set)) out.push(F('error', A, `${p.name} leaves ${k} unset; a preset sets the whole Charter.`, at));
    for (const [k, v] of Object.entries(VALID)) if (!v.includes(p.set[k])) out.push(F('error', A, `${p.name}: ${k} is ${p.set[k]}.`, at));
    if (p.set.edicts.length > 3 || p.set.edicts.some(e => !EDICTS.includes(e))) out.push(F('error', A, `${p.name}'s edicts ${p.set.edicts.join(', ')}.`, at));
    for (const [a, b] of CLASH) if (p.set.edicts.includes(a) && p.set.edicts.includes(b)) out.push(F('error', A, `${p.name} gives ${a} and ${b} together.`, at));
    for (const k of P.NEVER) if (k in p.set) out.push(F('error', A, `${p.name} writes ${k}.`, at));
    if (!p.line || p.line.length > 160) out.push(F('error', A, `${p.name}'s line is missing or too long to read before a tap.`, at));
    const tip = T.tipOf('preset:' + p.id); if (!tip || !tip.how) out.push(F('error', A, `No tip with a HOW for preset:${p.id}.`, 'src/view/tips.js'));
    // applied over a guild with every pick of the player's set
    const g = G.newGuild(); g.realm.seed = 266; const C = g.charter; C.fitGear = 'none'; C.heat = 2; C.heatBar = ['cursed']; g.hallQueue = [{room: 'forge'}]; g.qlog = {track: 'q1'};
    const h = Object.values(g.heroes)[0]; h.gear = h.gear || {}; const it = {uid: 'u1', name: 'Test blade', pinned: true, keepFor: 'Wren'}; h.gear.weapon = it;
    const seats = JSON.stringify((g.company || {}).members || []), before = JSON.stringify({q: g.hallQueue, t: g.qlog, it});
    P.applyPreset(g, p.id);
    if (C.heat !== 2 || JSON.stringify(C.heatBar) !== '["cursed"]') out.push(F('error', A, `${p.name} changed the Heat dial or its bars.`, at));
    if (C.fitGear !== 'none') out.push(F('error', A, `${p.name} changed the GEAR switch.`, at));
    if (JSON.stringify({q: g.hallQueue, t: g.qlog, it: h.gear.weapon}) !== before) out.push(F('error', A, `${p.name} touched the build queue, a pursued quest or a chosen piece.`, at));
    if (JSON.stringify((g.company || {}).members || []) !== seats) out.push(F('error', A, `${p.name} changed the Company's seats.`, at));
    if (P.presetOf(g) !== p.id) out.push(F('error', A, `${p.name} applied but the row does not read it.`, at));
    C.temperament = C.temperament === 'Bold' ? 'Careful' : 'Bold'; if (P.presetOf(g) === p.id) out.push(F('error', A, `${p.name} still shown after a dial was changed by hand (it should read YOUR OWN).`, at)); }
  // Heat from zero stays at zero
  { const g = G.newGuild(); for (const p of P.PRESETS){ P.applyPreset(g, p.id); if ((g.charter.heat | 0) !== 0) out.push(F('error', A, `${p.name} raised Heat from 0.`, at)); } }
  for (const k of ['presets', 'presetOwn', 'annals', 'annalsPage', 'annalsRecon']){ const tip = T.tipOf(k); if (!tip || !tip.how) out.push(F('error', A, `No tip with a HOW for ${k}.`, 'src/view/tips.js')); if (!HB.pageFor(k)) out.push(F('error', A, `${k} has no handbook page.`, 'src/view/handbook.js')); }
  return out; }

export async function sim(){
  const out = [], { player } = await imp('tools/police/sim.mjs'), { fillGuild } = await imp('src/sim/guildname.js'), { wrap } = await imp('src/gfx/font.js'), AN = await imp(an), TR = await imp('src/sim/trim.js');
  const TB = await imp('src/sim/talkbank.js'), SH = await imp('src/view/sheets.js'), CO = await imp('src/sim/collections.js');
  const play = async (seed, days) => { const P = await player(seed); for (let h = 0; h < days*24; h++) P.advance(75); return P.g; };
  const g = await play(4100, 90), pages = AN.annalsPages(g), months = Math.floor((Math.floor(g.clock/1800) + 1 - 1)/28);
  if (pages.length !== months) out.push(F('error', A, `${pages.length} pages after ${months} months turned; one a month.`, an));
  pages.forEach((p, i) => { if (p.n !== i) out.push(F('error', A, `Page ${i} is numbered ${p.n}.`, an));
    if (!p.lines || !p.lines.length) out.push(F('error', A, `${p.title} has no words.`, an));
    for (const l of p.lines || []){ const t = fillGuild(l);
      if (/\bthe Godhand\b/i.test(t)) out.push(F('error', A, `"the Godhand" in the Annals: ${t}`, an));
      if (/\b\d+\s+(rooms?|floors?|steps?|quests?)\b|\bof \d+\b|\b(rooms?|floors?|steps?) (left|to go)\b/i.test(t)) out.push(F('error', A, `The Annals count what is hidden: ${t}`, an));
      if (/undefined|NaN|null|\[object|«|»/.test(t)) out.push(F('error', A, `A raw value in the Annals: ${t}`, an));
      if (wrap(t, 300).some(s => s.length === 0)) out.push(F('error', A, `A line that does not wrap: ${t}`, an)); } });
  const g2 = await play(4100, 90); if (JSON.stringify(AN.annalsPages(g2)) !== JSON.stringify(pages)) out.push(F('error', A, 'The same seed wrote different pages.', an));
  // an older save: no Annals kept
  { const P = await player(5200); for (let h = 0; h < 40*24; h++) P.advance(75); delete P.g.realm.annals; for (let h = 0; h < 2*24; h++) P.advance(75);
    const q = AN.annalsPages(P.g); if (!q.length || !q[0].recon) out.push(F('error', A, 'An older save got no first page written afterwards.', an)); }
  // the trim: only past the newest sixty
  { const gg = JSON.parse(JSON.stringify(g)); gg.realm.annals.pages = Array.from({length: 70}, (_, i) => ({n: i, title: 'x', lines: ['a', 'b', 'c', 'd', 'e']}));
    TR.trimSave(gg); const L = gg.realm.annals.pages; if (L.slice(0, 10).some(p => p.lines.length !== 3) || L.slice(10).some(p => p.lines.length !== 5)) out.push(F('error', A, 'The trim shortened the wrong pages.', 'src/sim/trim.js')); }
  if (!SH.SHEETS.annals) out.push(F('error', A, 'THE ANNALS has no row in the table of sheets.', 'src/view/sheets.js'));
  if (!CO.BOOKS.some(b => b[0] === 'annals')) out.push(F('error', A, 'THE ANNALS is not among the books.', 'src/sim/collections.js'));
  for (const id of ['annals', 'charter_preset']) if (!TB.TOPICS.some(t => t.id === id)) out.push(F('error', A, `The talk bank has no ${id} situation.`, 'src/sim/talkbank.js'));
  return out; }
