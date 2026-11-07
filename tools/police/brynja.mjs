// Checks for iq-m5-066c: the founder Sefa is Brynja now, a berserker with a voice of her own (the user, 1 Nov).
//   data  no player-facing line anywhere in the game still says Sefa; no recruit or rival can be drawn with a founder's
//         first name; Brynja's own lines (her part B in the conversations, her muttering, gear lines, answers, her
//         fierce voice in every topic, at the hall and in town) never call her a healer or have her heal, bandage, pray or
//         bless, and nobody else's line asks her to; the conversation casting holds for the founders (Brynja plays B
//         first, never C; Brann the paladin takes the healer's part) and every calling has lines to fall back on
//   sim   an old save renames Sefa once, everywhere (hero, bonds sorted again, the Company, feed and journal, anything
//         keyed by name), keeps her level, gear and history, renames anyone else first-named Brynja, and leaves every
//         name unique; a new guild starts with Brynja
import path from 'path';
import { ROOT, F, srcFiles, read, literals } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
/* a line that has the speaker heal, tend wounds, pray or bless, or calls her a healer */
const HEALERISH = /\b(heal(s|ed|er|ers|ing)?|bandag\w*|stitch\w*|salves?|pray\w*|bless\w*|chapel|hymns?|amen|the light|saints?|my patients?|let me (look|see)( at)? (it|that|your|the wound))\b/i;

export async function data(){
  const out = [], at = 'src/sim/banter.js';
  // 1. the old name is gone from what the player reads (guild.js keeps it to rename old saves)
  for (const f of srcFiles()){ if (f === 'src/sim/guild.js') continue;
    for (const {s, line} of literals(read(f))) if (/\bSefa\b/.test(s)) out.push(F('error', 'brynja', `A line still says Sefa (she is Brynja now): "${s.slice(0, 80)}"`, `${f}:${line}`, 'Say Brynja, or use the part placeholder.')); }
  // 2. founders' first names are never drawn for anyone else
  const P = await imp('src/sim/people.js'), founders = P.FOUNDERS.map(f => f.name);
  if (!founders.includes('Brynja') || P.FOUNDERS.find(f => f.name === 'Brynja').cls !== 'berserker') out.push(F('error', 'brynja', 'Brynja is not a founder and a berserker.', 'src/sim/people.js FOUNDERS'));
  if (!P.PERSONA.Brynja) out.push(F('error', 'brynja', 'Brynja has no persona (traits).', 'src/sim/people.js PERSONA'));
  for (const {s, line} of literals(read('src/sim/names.js'))) if (founders.includes(s)) out.push(F('error', 'brynja', `The name pools hold the founder's name ${s}: a recruit could be called "${s} Ashby" beside her.`, `src/sim/names.js:${line}`));
  // 3. the voice and the casting
  const V = await imp('src/sim/voices.js'), C = await imp('src/sim/classes.js'), B = await imp('src/sim/banter.js'), TK = await imp('src/sim/talk.js'), HM = await imp('src/view/hallmap.js');
  const me = {name: 'Brynja', cls: 'berserker', traits: P.PERSONA.Brynja ? P.PERSONA.Brynja.traits : []};
  if (V.voiceFor(me) !== 'fierce' || !V.VOICES.fierce) out.push(F('error', 'brynja', `Brynja speaks in the ${V.voiceFor(me)} voice, not her own fierce one.`, 'src/sim/voices.js FIXED'));
  const st = V.stampOf('Brynja'); if (!st || st.oath !== "Wolf's teeth") out.push(F('warn', 'brynja', 'Brynja\'s stamp is drawn from her name, not the one written for her.', 'src/sim/voices.js OWN_STAMP'));
  if (C.letterOf(me) !== 'B') out.push(F('error', 'brynja', `Brynja plays the ${C.letterOf(me)} part first, not her own B.`, 'src/sim/classes.js FOUNDER_PART'));
  if ((C.PARTS.berserker || []).includes('C')) out.push(F('error', 'brynja', 'A berserker can play the healer\'s part C, so Brynja would speak a cleric\'s lines.', 'src/sim/classes.js PARTS'));
  for (const cls of Object.keys(C.PARTS)){ const L = C.letterOf({name: 'x', cls});
    if (!B.SOLO[L]) out.push(F('error', 'brynja', `A ${cls} plays ${L} first, which has no muttering lines.`, at));
    for (const k of ['self', 'give', 'thanks']) if (!B.EQUIP[k][L]) out.push(F('error', 'brynja', `A ${cls} plays ${L} first, which has no ${k} gear lines (run.js would bubble nothing).`, at)); }
  for (const [i, t] of B.THEMES.entries()) if (!t.ans.B || t.ans.B.length < 3) out.push(F('error', 'brynja', `Theme ${i} has no answers for the wild heart.`, at));
  const party = P.FOUNDERS.map(f => ({name: f.name, cls: f.cls})), mine = B.CONVOS.filter(c => c.cast.includes('B') && c.cast.length <= 4 && !c.tags.some(t => t.startsWith('is:')));      // (a Company of five or six's own and a cleric's, iq-m5-147, are cast with more than the founders)
  let cast = 0, old = 0; for (const c of B.CONVOS){ const r = C.castParts(party, c.cast); if (r){ if (c.cast.includes('B')){ cast++; if (r.B.name !== 'Brynja') out.push(F('error', 'brynja', `Conversation ${c.id} gives Brynja's part to ${r.B.name}.`, at)); } else old++;
      if (r.C && r.C.name === 'Brynja') out.push(F('error', 'brynja', `Conversation ${c.id} casts Brynja as the healer.`, at)); } }
  if (cast < mine.length) out.push(F('error', 'brynja', `${mine.length - cast} of Brynja's conversations cannot be cast with the founders.`, at));
  if (mine.length < 100) out.push(F('warn', 'brynja', `Only ${mine.length} conversations have Brynja's part.`, at));
  for (const t of Object.keys(TK.FIERCE || {})){ const g = TK.FIERCE[t]; if (!g.open || g.open.length < 3 || !g.reply || g.reply.length < 3) out.push(F('error', 'brynja', `Her voice has too few lines for "${t}".`, 'src/sim/talk.js FIERCE')); }
  if (Object.keys(TK.FIERCE || {}).length < 23) out.push(F('error', 'brynja', 'Her voice does not cover every topic.', 'src/sim/talk.js FIERCE'));
  for (const [act, by] of Object.entries(HM.HALL_LINES)) if (!by.fierce) out.push(F('error', 'brynja', `At the hall she has no lines while ${act}.`, 'src/view/hallmap.js'));
  // 4. no line of hers heals, prays or blesses; nobody asks her to
  const hers = [];
  for (const c of mine) for (const [L, s] of c.lines) if (L === 'B') hers.push(['conversation ' + c.id, s]); else if (/\{B\}/.test(s) && HEALERISH.test(s) && !/\{C\}/.test(s)) out.push(F('error', 'brynja', `A line asks Brynja to heal or pray: "${s}"`, at));
  for (const c of B.CONVOS) for (const [, s] of c.lines) if (/\bBrynja\b/.test(s) && HEALERISH.test(s)) out.push(F('error', 'brynja', `A line names Brynja with healing or prayer: "${s}"`, at));
  for (const s of B.SOLO.B) hers.push(['SOLO.B', s]);
  for (const k of ['self', 'give', 'thanks']) for (const s of B.EQUIP[k].B) hers.push(['EQUIP.' + k, s]);
  for (const t of B.THEMES) for (const s of t.ans.B || []) hers.push(['THEMES', s]);
  for (const [t, g] of Object.entries(TK.FIERCE || {})) for (const p of ['open', 'reply', 'chime']) for (const s of g[p] || []) hers.push(['talk ' + t, s]);
  for (const [a, by] of Object.entries(HM.HALL_LINES)) for (const s of by.fierce || []) hers.push(['hall ' + a, s]);
  for (const [a, L] of Object.entries((V.ACT_SAY || {}).fierce || {})) for (const s of L) hers.push(['town ' + a, s]);
  const VF = V.VOICES.fierce || {}; for (const s of [...(VF.open || []), ...(VF.close || []), ...(VF.oath || []), st.catch, st.oath]) hers.push(['her voice', s]);
  for (const [w, s] of hers){ if (HEALERISH.test(s)) out.push(F('error', 'brynja', `Brynja (${w}) heals, prays or blesses: "${s}"`, at, 'The paladin heals now; she lifts the party by daring.'));
    if (/\b(Brann|Wren|Odrin|Sefa)\b/.test(s) && !/^conversation/.test(w)) out.push(F('warn', 'brynja', `Brynja (${w}) names a founder for whoever is there: "${s}"`, at)); }
  if (!out.length) out.push(F('info', 'brynja', `Brynja has ${hers.length} lines of her own (${mine.length} conversations with her part); the founders can still cast ${old} of the older conversations.`, at));
  return out;
}

export async function sim(){
  const out = [], G = await imp('src/sim/guild.js'), N = await imp('src/sim/names.js'), at = 'src/sim/guild.js brynja66c';
  const g = G.newGuild();
  if (!g.heroes.Brynja || g.heroes.Sefa) out.push(F('error', 'brynja', 'A new guild does not start with Brynja.', 'src/sim/guild.js'));
  // an old save: Sefa everywhere, a cleric still, with a recruit and a hero who share the new first name
  const old = JSON.parse(JSON.stringify(g).replace(/\bBrynja\b/g, 'Sefa')); delete old.brynja66c; delete old.callings66;
  Object.assign(old.heroes.Sefa, {cls: 'cleric', lv: 33, xp: 7, mood: .2, gear: {}, scars: ['scar_jaw']});
  old.heroes['Brynja Holt'] = {cls: 'berserker', lv: 5, xp: 0, perks: [], traits: ['brave'], gear: {}, mood: 0, duty: 'party'};
  old.bonds = {'Odrin|Sefa': .4, 'Brann|Sefa': .2, 'Brynja Holt|Sefa': .1};
  old.recruits = [{name: 'Brynja Ashby', cls: 'berserker', lv: 3}];
  old.company = Object.assign(old.company || {}, {members: ['Brann', 'Sefa']});
  old.realm.feed = (old.realm.feed || []).concat([{day: 2, text: 'Sefa and Brynja Ashby share a drink in Hrimgard.'}]);
  old.memory = [{text: 'when Sefa held the stair', n: 3}];
  const n = G.fixGuild(old), s = JSON.stringify(n);
  if (!n.heroes.Brynja || n.heroes.Sefa) out.push(F('error', 'brynja', 'An old save keeps Sefa as Sefa.', at));
  else { const h = n.heroes.Brynja; if (h.cls !== 'berserker' || h.lv !== 33 || h.xp !== 7 || !(h.scars || []).includes('scar_jaw')) out.push(F('error', 'brynja', 'The rename lost Brynja\'s calling, level, XP or scars.', at)); }
  if (/\bSefa\b/.test(s)) out.push(F('error', 'brynja', `The renamed save still says Sefa somewhere: ${s.match(/.{0,40}\bSefa\b.{0,20}/)[0]}`, at));
  if (n.bonds['Brynja|Odrin'] !== .4 || n.bonds['Brann|Brynja'] !== .2) out.push(F('error', 'brynja', `Bonds were not carried over with their keys sorted: ${JSON.stringify(n.bonds)}`, at));
  if (!n.company || !n.company.members.includes('Brynja')) out.push(F('error', 'brynja', 'The Company lost Brynja in the rename.', at));
  const others = [...Object.keys(n.heroes), ...n.recruits.map(r => r.name)].filter(x => /^Brynja\b/.test(x) && x !== 'Brynja');
  if (others.length) out.push(F('error', 'brynja', `Others still first-named Brynja beside her: ${others.join(', ')}.`, at));
  const names = [...Object.keys(n.heroes), ...n.recruits.map(r => r.name)]; if (new Set(names).size !== names.length) out.push(F('error', 'brynja', 'The rename left two people with one name.', at));
  const used = N.namesInUse(n); if (!used.has('Brynja')) out.push(F('error', 'brynja', 'namesInUse does not see Brynja.', 'src/sim/names.js'));
  const again = G.fixGuild(JSON.parse(s)); if (JSON.stringify(again) !== s) out.push(F('error', 'brynja', 'The rename ran twice.', at));
  return out;
}
