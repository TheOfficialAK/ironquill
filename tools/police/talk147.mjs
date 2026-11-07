// Checks for iq-m5-147: a Company of five or six talks (the user, 7 Nov: "Once additional hero slots are unlocked I plan
// to hire a cleric. Please ensure conversations between the 4 founders and any additional heroes are accounted for in
// the language engines").
//   data  the newcomer's story (src/sim/newtalk.js): every line clean, short enough for a bubble, plain (nothing stagey,
//         no exposition, no feelings announced), every stage with something for a newcomer of every calling, each past
//         the same for the same name; the cleric's conversations hold the Paladin and the cleric to their parts; groups
//         of five and six cast with five and six and never with four; the fairer cast over many draws in every Company:
//         a founder's own story and anything that calls someone he or she stays with the founder, a bow, spells, prayers
//         and a shield with the calling that carries them, no line names a founder who is not there or its own speaker,
//         every hero of a Company of five or six has a part in many conversations; the views' exchanges for every
//         stage and place
//   live  contracts and the views' chatter with a Company of five and of six whose newcomers are in their first weeks:
//         every member speaks a fair share, every newcomer has their own lines, the founders keep theirs, a sleeper by
//         the fire neither speaks, answers nor is named, and the same contract says the same twice
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { lineFaults } from './sim.mjs';
import { STAGEY, EXPO, FEEL, MAX_LEN } from './naturaltalk.mjs';
import { measure, shares, FOUNDERS, COMPANIES } from './talkshare147.mjs';
const imp = f => import(path.join(ROOT, f));
const HEALERISH = /\b(heal(s|ed|er|ers|ing)?|bandag\w*|stitch\w*|salves?|pray\w*|bless\w*|chapel|hymns?|amen|saints?)\b/i;
const CALLING = /\b(knight|paladin|berserker|ranger|rogue|mage|warlock|cleric|bard|healer)\b/i;
const FNAMES = FOUNDERS.map(f => f[0]);
const hero = (name, cls, traits) => ({name, cls, traits: traits || []});
/* the fairness a share must reach: of an even share, at least this much (talk, barks and battle banter left out) */
export const SHARE = {talk: .55, convo: .4, views: .6, newcomer: 1, big: 150};

export async function data(){
  const out = [], N = await imp('src/sim/newtalk.js'), B = await imp('src/sim/banter.js'), T = await imp('src/sim/talk.js'), Cl = await imp('src/sim/classes.js'), R = await imp('src/sim/rng.js'), at = 'src/sim/newtalk.js';
  const check = (t, where, o = {}) => { const s = String(t);
    for (const x of lineFaults(s)) out.push(F('error', 'talk147', `"${s}" has ${x}.`, where));
    if (s.length > MAX_LEN) out.push(F('warn', 'talk147', `A line is too long for a bubble (${s.length}): "${s}"`, where));
    if (STAGEY.test(s)) out.push(F('error', 'talk147', `A line reads stagey: "${s}"`, where));
    if (EXPO.test(s)) out.push(F('error', 'talk147', `A line tells what both already know: "${s}"`, where));
    if (FEEL.test(s)) out.push(F('warn', 'talk147', `A line announces a feeling: "${s}"`, where));
    if (o.anyone && HEALERISH.test(s)) out.push(F('error', 'talk147', `A line anyone may say (Brynja too) heals or prays: "${s}"`, where));
    if (o.anyone && CALLING.test(s)) out.push(F('error', 'talk147', `A line anyone may say names a calling: "${s}"`, where)); };
  // the newcomer's conversations, filled for a newcomer of every calling
  const kinds = {}; for (const c of N.NEW_CONVOS){ kinds[c.kind] = (kinds[c.kind] || 0) + 1;
    if (!c.kind) out.push(F('error', 'talk147', `A newcomer conversation has no stage: "${c.lines[0][1]}"`, at));
    for (const L of c.cast) if (L !== 'N' && !['K', 'R', 'M', 'B'].includes(L)) out.push(F('error', 'talk147', `A newcomer conversation has the part ${L}, which is no founder's: "${c.lines[0][1]}"`, at));
    for (const [L, t] of c.lines){ for (const cls of Cl.CALLINGS) check(N.fillNew(t, hero('Columba', cls)), at);
      if (L === 'B' && HEALERISH.test(t)) out.push(F('error', 'talk147', `Brynja heals or prays in a newcomer conversation: "${t}"`, at)); } }
  for (const k of ['welcome', 'history', 'past', 'settling', 'friends', 'belong']) if (!kinds[k]) out.push(F('error', 'talk147', `No newcomer conversation is of the kind ${k}.`, at));
  for (const cls of Cl.CALLINGS) for (const st of Object.keys(N.STAGE_KINDS)){ const h = hero('Columba', cls, ['curious']), n = N.NEW_CONVOS.filter(c => N.fitsNew(c, h, st)).length;
    if (n < 8) out.push(F('error', 'talk147', `A ${cls} newcomer has only ${n} conversations of their own when ${st}.`, at)); }
  // each newcomer's past the same for the same name, and different names different pasts
  { const a = N.pastOf(hero('Mirela', 'cleric')), b = N.pastOf(hero('Mirela', 'cleric')), seen = new Set();
    if (JSON.stringify(a) !== JSON.stringify(b)) out.push(F('error', 'talk147', 'A newcomer\'s past is not the same twice.', at));
    for (const n of ['Mirela', 'Corwin', 'Tamsin', 'Columba', 'Ylva', 'Halvard', 'Gerrit', 'Bracken']) seen.add(N.pastOf(hero(n, 'cleric')).home);
    if (seen.size < 4) out.push(F('warn', 'talk147', `Eight newcomers share only ${seen.size} homes.`, at)); }
  // the views' exchanges and lines
  for (const [st, L] of Object.entries(N.NEW_EX)) for (const w of ['hall', 'town', 'camp']) for (const by of ['N', 'F'])
    if (!L.some(e => e[0] === by && e[3].includes(w))) out.push(F('warn', 'talk147', `No ${st} exchange opened by ${by === 'N' ? 'the newcomer' : 'a founder'} at the ${w}.`, at));
  for (const L of Object.values(N.NEW_EX)) for (const e of L) for (const t of [e[1], e[2]]) check(t.replace('{new}', 'Columba').replace('{place}', 'Greywater'), at);
  for (const T2 of [N.NEW_SAY, N.ABOUT_NEW]) for (const L of Object.values(T2)) for (const [t] of L) check(t.replace('{new}', 'Columba'), at, {anyone: T2 === N.ABOUT_NEW});
  for (const c of N.CHORUS){ for (const t of c.lines) check(t, at, {anyone: true}); if (c.lines.length < 5) out.push(F('warn', 'talk147', `A group exchange has fewer than five voices: "${c.lines[0]}"`, at)); }
  for (const [cls, L] of Object.entries(B.SOLO_CLS)) for (const t of L) check(t, 'src/sim/banter.js');
  // the written library: the cleric's conversations and the groups
  const ab = 'src/sim/banter.js', CV = B.CONVOS, big = CV.filter(c => c.cast.length >= 5), cler = CV.filter(c => c.tags.includes('is:C:cleric'));
  if (cler.length < 16) out.push(F('error', 'talk147', `Only ${cler.length} conversations are a cleric's.`, ab));
  if (cler.filter(c => c.tags.includes('is:K:paladin')).length < 10) out.push(F('error', 'talk147', 'Fewer than ten conversations are the cleric\'s with the Paladin.', ab));
  if (big.length < 16) out.push(F('error', 'talk147', `Only ${big.length} conversations are for five or six.`, ab));
  for (const tag of ['walk', 'camp', 'afterfight', 'descend', 'boss']) if (!big.some(c => c.tags.includes(tag))) out.push(F('warn', 'talk147', `No conversation for five or six is tagged ${tag}.`, ab));
  for (const c of CV) for (const [L, t] of c.lines){ if ((L === 'X' || L === 'Y') && (HEALERISH.test(t) || CALLING.test(t))) out.push(F('error', 'talk147', `A line anyone may say heals, prays or names a calling: "${t}"`, ab)); }
  // casting in every Company, the fairer way, over many draws
  const parties = Object.entries(COMPANIES).map(([k, x]) => [k, [...FOUNDERS, ...x].map(([n, c, tr]) => hero(n, c, tr))]);
  parties.push(['four', FOUNDERS.map(([n, c, tr]) => hero(n, c, tr))]);
  const GEN = /\b(he|him|his|she|her|hers|himself|herself)\b/i, LORE = {K: /\b(Millbrook|goose|the Ridge)\b/, R: /\b(Reedmarsh|stilts|my aunt)\b/, B: /\b(gran|mother|brothers|Hrimgard|the fells)\b/i};
  const FIT = {R: [/\b(arrows?|bows?|bowstring|quiver)\b/i, ['ranger']], M: [/\b(spells?|fireballs?|mana|wand)\b/i, ['mage', 'warlock']], C: [/\b(heal\w*|bandag\w*|pray\w*)\b/i, ['cleric', 'paladin']]};
  const r = R.rng(R.hashSeed(147, 'castcheck')), bad = new Map(), note = (k, msg) => { if (!bad.has(k)) bad.set(k, msg); };
  for (const [k, P] of parties){ const roles = Object.fromEntries(P.map(h => [h.name, 0])), said = Object.fromEntries(P.map(h => [h.name, 0]));      // (who has spoken, kept as the talk keeps it)
    for (const c of CV){ const fit = {}; for (const [L, f] of Object.entries(T.partFit(c))){ if (f.own && P.some(h => h.name === f.own)) fit[L] = ['@' + f.own]; else if (f.cls) fit[L] = f.cls; }
      if (big.includes(c) && k === 'four' && Cl.castParts(P, c.cast, {fit})) note('four' + c.id, `A conversation for five or six casts with four: "${c.lines[0][1]}"`);
      for (let i = 0; i < 6; i++){ const cast = Cl.castParts(P, c.cast, {fit, r, said}); if (!cast) break;
        for (const L of c.cast) roles[cast[L].name]++; for (const [L] of c.lines) said[cast[L].name]++;
        const all = c.lines.map(l => l[1]).join(' ');
        for (const L of ['K', 'R', 'M', 'B']){ const f = FNAMES.find(n => Cl.FOUNDER_PART[n] === L); if (!cast[L] || cast[L].name === f || !P.some(h => h.name === f)) continue;
          if (GEN.test(all)) note('gen' + c.id + L, `${cast[L].name} plays ${f}'s part in a conversation that calls someone he or she: "${c.lines[0][1]}"`);
          if (LORE[L] && LORE[L].test(all)) note('lore' + c.id + L, `${cast[L].name} plays ${f}'s part in a conversation about ${f}'s own story: "${c.lines[0][1]}"`); }
        for (const [L, [re, cl]] of Object.entries(FIT)){ const own = c.lines.filter(l => l[0] === L).map(l => l[1]).join(' '); if (cast[L] && re.test(own) && !cl.includes(cast[L].cls) && !c.tags.some(t => t.startsWith('is:' + L)))
          note('fit' + c.id + L, `A ${cast[L].cls} is cast in the ${L} part of a line about what a ${cl[0]} carries: "${own}"`); }
        // names: the line as filled never names its own speaker, nor a founder who is not in the party
        for (const [L, t] of c.lines){ const txt = t.replace(/\{([KRMCBXY])\}/g, (m, Q) => cast[Q] ? cast[Q].name : (P.find(h => Cl.partsOf(h).includes(Q)) || {name: 'friend'}).name);
          for (const n of FNAMES) if (new RegExp('\\b' + n + '\\b').test(t) && cast[Cl.FOUNDER_PART[n]] && cast[Cl.FOUNDER_PART[n]].name !== n && !P.some(h => h.name === n)) note('nm' + c.id, `"${t}" names ${n}, who is not there.`);
          if (new RegExp('(^|[.!?] )' + cast[L].name + '[,!?.]|, ' + cast[L].name + '[.!?]').test(txt) && !/\b(Brann|Wren|Odrin|Brynja)\b/.test(t)) note('self' + c.id, `${cast[L].name} names themself: "${txt}"`); } } }
    if (k !== 'four'){ const tot = Object.values(roles).reduce((a, b) => a + b, 0), even = tot / P.length;
      for (const h of P) if (roles[h.name] < even*.35) out.push(F('error', 'talk147', `In the Company with ${COMPANIES[k].map(x => x[0]).join(' and ')}, ${h.name} (${h.cls}) is cast in only ${roles[h.name]} of ${tot} parts (an even share ${Math.round(even)}).`, ab));
      out.push(F('info', 'talk147', `Parts cast over the library, ${k}: ` + P.map(h => `${h.name} ${roles[h.name]}`).join(', ') + '.', ab)); } }
  for (const m of bad.values()) out.push(F('error', 'talk147', m, ab));
  out.push(F('info', 'talk147', `A Company of five or six: ${N.NEW_CONVOS.length} newcomer conversations (` + Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ') + `), ${cler.length} a cleric's (${cler.filter(c => c.tags.includes('is:K:paladin')).length} with the Paladin), ${big.length} for five or six; ` +
    `views: ${Object.values(N.NEW_EX).reduce((a, L) => a + L.length, 0)} newcomer exchanges, ${Object.values(N.NEW_SAY).reduce((a, L) => a + L.length, 0) + Object.values(N.ABOUT_NEW).reduce((a, L) => a + L.length, 0)} single lines, ${N.CHORUS.length} group exchanges; muttering for ${Object.keys(B.SOLO_CLS).join(', ')}.`, at));
  return out;
}

export async function live(o = {}){
  const out = [], at = 'src/sim/talk.js';
  const res = await measure({companies: o.companies || ['cleric', 'knightRogue'], grades: o.grades || [3], n: 1, secs: o.secs || 900, stage: 'welcome', views: {hours: o.hours || 24, sleepers: true}});
  for (const [k, M] of Object.entries(res)){ const n = M.names.length, even = 1/n, news = M.names.slice(4);
    const talk = M.dungeon.filter(L => L.kind !== 'bark' && L.kind !== 'battle'), conv = M.dungeon.filter(L => L.kind === 'convo' || L.kind === 'newcomer');
    const S = shares(talk, M.names), SC = shares(conv, M.names), SV = shares(M.views, M.names);
    for (const x of M.names){
      // (a short contract's talk is a small sample: a share under the bar is an error from SHARE.big lines, a warning below)
      if (talk.length >= 40 && S[x].share < even*SHARE.talk) out.push(F(talk.length >= SHARE.big ? 'error' : 'warn', 'talk147', `${k}: ${x} says ${(S[x].share*100).toFixed(1)}% of the dungeon's talk (an even share ${(even*100).toFixed(0)}%).`, at));
      if (conv.length >= 30 && SC[x].share < even*SHARE.convo) out.push(F('warn', 'talk147', `${k}: ${x} has ${(SC[x].share*100).toFixed(1)}% of the written conversations' lines.`, at));
      if (M.views.length >= 60 && SV[x].share < even*SHARE.views) out.push(F(M.views.length >= SHARE.big ? 'error' : 'warn', 'talk147', `${k}: ${x} says ${(SV[x].share*100).toFixed(1)}% of the Company's chatter at the hall, in town and by the fire.`, at)); }
    for (const x of news){ const d = M.dungeon.filter(L => L.kind === 'newcomer' && L.who === x).length, v = M.views.filter(L => L.kind === 'newcomer' && (L.who === x || new RegExp('\\b' + x + '\\b').test(L.text))).length;
      if (!d) out.push(F('error', 'talk147', `${k}: ${x}, new to the Company, has no conversation of their own in a contract of their first weeks.`, at));
      if (!v) out.push(F('error', 'talk147', `${k}: ${x}, new to the Company, has nothing of their own said at the hall, in town or by the fire.`, at)); }
    for (const f of FNAMES) if (!conv.some(L => L.who === f)) out.push(F('warn', 'talk147', `${k}: ${f} says nothing in the written conversations.`, at));
    // a sleeper by the fire: never speaks, answers or is named
    for (const L of M.views.filter(L => L.asleep && L.asleep.length)){ const z = L.asleep[0];
      if (L.who === z) out.push(F('error', 'talk147', `${k}: ${z} speaks while asleep: "${L.text}"`, 'src/sim/chitchat.js'));
      else if (new RegExp('\\b' + z + '\\b').test(L.text)) out.push(F('error', 'talk147', `${k}: a line names ${z}, asleep: "${L.text}"`, 'src/sim/chitchat.js')); }
    out.push(F('info', 'talk147', `${k} (the newcomers in their first weeks): dungeon talk ` + M.names.map(x => `${x} ${(S[x].share*100).toFixed(0)}%`).join(', ') + '; chatter ' + M.names.map(x => `${x} ${(SV[x].share*100).toFixed(0)}%`).join(', ') + `; newcomer lines ${M.dungeon.filter(L => L.kind === 'newcomer').length} in the dungeon, ${M.views.filter(L => L.kind === 'newcomer').length} in the views; group exchanges ${new Set(M.dungeon.filter(L => L.parts >= 5).map(L => L.id)).size} in the dungeon, ${M.views.filter(L => L.kind === 'chorus' && !L.to).length} in the views.`, at)); }
  // the same contract twice says the same
  { const a = await measure({companies: ['cleric'], grades: [2], n: 1, secs: 300, stage: 'welcome', views: false}), b = await measure({companies: ['cleric'], grades: [2], n: 1, secs: 300, stage: 'welcome', views: false});
    const ta = a.cleric.dungeon.map(L => L.who + ':' + L.text).join('\n'), tb = b.cleric.dungeon.map(L => L.who + ':' + L.text).join('\n');
    if (ta !== tb) out.push(F('error', 'talk147', 'The same contract with a newcomer said different things twice: the talk is not seeded.', at)); }
  return out;
}
