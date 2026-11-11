// Tooltip checks (the user, 30 Oct, a standing rule: every item, resource, building, service, stat and term explains
// what it is and what it is for in a brief popup; src/view/tips.js holds the words, src/view/tipcard.js the card).
//   data    every table entry the player meets has a tip (relics, skills, gems in every grade, services, places, sites,
//           families, roles, monster affixes and elements, traits and scars, rooms, materials, supplies, stats, unique
//           powers, item kinds and rarities, the ledger's kinds, forge work, masters, houses and their tiers, ranks,
//           grades, standing, mounts, weather above and below, the end game's marks, the hall's stages and condition,
//           the treasure room's levels, the Guild Quarter's buildings, jobs, the Charter's settings and the edicts), and
//           an item of every kind and rarity gets one; every tip has a title, what it is and what it is for, within the
//           card's limits (short enough to fit a small phone with room to spare), in the font's letters, never cut
//           short with "...", ending its sentences, in plain words
//   static  every tip key written in the views (tip: '...', withTip, tipT, tipHit, tb) is in the glossary, and every
//           prefix used with a name ('svc:' + s) has entries
import path from 'path';
import { ROOT, F, read, srcFiles } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const GLYPHS = /^[A-Za-z0-9 .,:;\-–+%/()!?"·×*[\]=<>&#']*$/;

export async function data(){
  const out = [], T = await imp('src/view/tips.js'), { textWidth } = await imp('src/gfx/font.js'), at = 'src/view/tips.js';
  const need = (key, what) => { if (!T.tipOf(key)) out.push(F('error', 'tooltips', `${what} has no tip ("${key}"): the player cannot learn what it is or what it is for.`, at, 'Add it to TIPS, or make the generator cover it.')); };
  const R = await imp('src/sim/relics.js'), SK = await imp('src/sim/skills.js'), FO = await imp('src/sim/forge.js'), W = await imp('src/sim/world.js'), RE = await imp('src/sim/realm.js');
  const MO = await imp('src/sim/monsters.js'), PE = await imp('src/sim/people.js'), HA = await imp('src/sim/hall.js'), IT = await imp('src/sim/items.js'), LE = await imp('src/sim/ledger.js');
  const HO = await imp('src/sim/houses.js'), TO = await imp('src/sim/town.js'), TR = await imp('src/sim/trip.js'), EN = await imp('src/sim/endgame.js'), HG = await imp('src/sim/hallgrid.js'), RNG = await imp('src/sim/rng.js');
  for (const k of Object.keys(R.RELICS)) need('relic:' + k, `The relic ${R.RELICS[k][0]}`);
  for (const t of [SK.SKILLS, SK.RARE]) for (const cls of Object.keys(t)) for (const k of Object.keys(t[cls])) need('skill:' + k, `The skill ${t[cls][k][0]}`);
  for (const k of Object.keys(FO.GEMS)) for (let g = 0; g < 3; g++){ need(`gem:${k}:${g}`, `The ${FO.GEM_TIER[g].toLowerCase()} ${k}`); if (!T.tipOf({gem: {k, t: g, fam: 'beast'}})) out.push(F('error', 'tooltips', `A ${k} gem gets no tip.`, at)); }
  for (const k of Object.keys(W.SERVICES)) need('svc:' + k, `The service ${W.SERVICES[k]}`);
  for (const P of W.PLACES) need('place:' + P.id, `The place ${P.name}`);
  for (const k of Object.keys(W.REGIONS)) need('region:' + k, `The region ${W.REGIONS[k].name}`);
  for (const S of RE.SITES) need('site:' + S.id, `The site ${S.name}`);
  for (const k of Object.keys(MO.FAMILIES)) need('fam:' + k, `The monster family ${k}`);
  for (const k of MO.ROLES) need('role:' + k, `The monster role ${k}`);
  for (const k of Object.keys(MO.AFFIX)) need('maffix:' + k, `The monster affix ${k}`);
  for (const k of Object.keys(MO.ELEMENT)) need('el:' + k, `The element ${k}`);
  MO.BEST_TIERS.forEach((t, i) => need('btier:' + i, `The Bestiary tier ${t.name}`));
  for (const k of Object.keys(PE.TRAITS)) need((PE.SCARS[k] ? 'scar:' : 'trait:') + k, `The trait ${PE.TRAITS[k][0]}`);
  for (const k of Object.keys(HA.ROOMS)) need('room:' + k, `The room ${HA.ROOMS[k].name}`);
  HA.VAULT_LV.forEach((n, i) => need('vault:' + i, `The treasure room level ${n}`));
  for (const k of Object.keys(IT.MATERIALS)) need('mat:' + k, `The material ${IT.MATERIALS[k]}`);
  for (const k of Object.keys(IT.STATS)) need('stat:' + k, `The affix ${IT.STATS[k][0]}`);
  for (const k of Object.keys(IT.UNIQUE)) need('unique:' + k, `The unique power of ${IT.UNIQUE[k][0]}`);
  for (const k of IT.RARITIES) need('rarity:' + k, `The rarity ${k}`);
  for (const k of Object.keys(LE.IN_KINDS)) need('in:' + k, `The ledger's money in, ${k}`);
  for (const k of Object.keys(LE.OUT_KINDS)) need('out:' + k, `The ledger's money out, ${k}`);
  for (const k of Object.keys(FO.RECIPES)) need('recipe:' + k, `The forge work ${k}`);
  for (const k of Object.keys(FO.MASTERS)) need('master:' + k, `The master ${FO.MASTERS[k].name}`);
  for (const k of Object.keys(HO.HOUSES)) need('house:' + k, `The house ${HO.HOUSES[k].name}`);
  HO.REP_TIERS.forEach((t, i) => need('rep:' + i, `The favour tier ${t[1]}`));
  for (const [r] of RE.RANKS) need('rank:' + r, `Rank ${r}`);
  for (let g = 1; g <= 8; g++) need('grade:' + g, `Grade ${g}`);
  TO.STANDING_NAME.forEach((n, i) => { if (n) need('standing:' + i, `The standing ${n}`); });
  TO.STABLE.forEach((s, i) => need('mount:' + i, `The mount ${s.name}`));
  for (const k of Object.keys(RE.WEATHER)) need('weather:' + k, `The weather ${k}`);
  for (const k of Object.keys(TR.WEATHER_NAME)) need('dwx:' + k, `The weather below ground ${k}`);
  for (const [k, t] of EN.NEEDS) if (t) need('end:' + k, `The end game's mark ${k}`);
  for (const k of Object.keys(EN.EXTRA)) need('end:extra:' + k, `The realm's own end game mark ${k}`);
  HG.STAGES.forEach((n, i) => need('stage:' + i, `The hall's stage ${n}`));
  HG.CONDITION.forEach((n, i) => need('condition:' + i, `The great hall's condition ${n}`));
  for (const k of ['party', 'train', 'build', 'smith', 'rest', 'guard']) need('job:' + k, `The job ${k}`);
  // tables kept in the views, read from their source (the views need a browser to import)
  const hud = read('src/view/hud.js'), art = read('src/view/buildart.js');
  for (const m of (hud.match(/const SUP_KEYS = \[([^\]]+)\]/) || ['', ''])[1].matchAll(/'(\w+)'/g)) need('supply:' + m[1], `The supply ${m[1]}`);
  for (const m of (hud.match(/const ED = \[([\s\S]*?)\];/) || ['', ''])[1].matchAll(/\['(\w+)', '/g)) need('edict:' + m[1], `The edict ${m[1]}`);
  for (const m of (hud.match(/const DIALS = \[([\s\S]*?)\]\]\];/) || ['', ''])[1].matchAll(/\['(temperament|purse|care)'[\s\S]*?\]\]\]/g)) for (const o of m[0].matchAll(/\['(\w+)', '/g)) if (o[1] !== m[1]) need(`${m[1]}:${o[1]}`, `The Charter's ${m[1]} ${o[1]}`);
  for (const m of (art.match(/const GUILD = \{([\s\S]*?)\};/) || ['', ''])[1].matchAll(/\b(g_\w+):/g)) need('use:' + m[1], `The Guild Quarter's building ${m[1]}`);
  // an item of every kind and rarity, as the game makes them
  const r = RNG.rng(7); for (const slot of IT.SLOTS) for (const rar of IT.RARITIES) for (let i = 0; i < 3; i++){ const it = IT.makeItem(r, 20 + i*30, 0, rar, {slot});
    if (!T.tipOf({item: it})) out.push(F('error', 'tooltips', `The item ${it.name} (${rar} ${it.kind}) gets no tip.`, at)); else check(`the item ${it.name}`, T.tipOf({item: it})); }
  // every tip: complete, short enough for the card on a small phone, in the font's letters, never cut, ending its sentences
  function check(key, t){
    if (!t || !t.title || !t.what || !t.forWhat){ out.push(F('error', 'tooltips', `The tip "${key}" is missing its ${!t ? 'everything' : !t.title ? 'title' : !t.what ? 'what it is' : 'what it is for'}.`, at)); return; }
    const L = T.TIP_LIMIT, all = [t.title, t.what, t.forWhat, t.how, t.more].filter(Boolean);
    for (const f of ['title', 'what', 'forWhat', 'how', 'more']) if (t[f] && String(t[f]).length > L[f]) out.push(F('warn', 'tooltips', `The tip "${key}": its ${f} is ${String(t[f]).length} letters (at most ${L[f]}).`, at));
    if (all.join(' ').length > L.all) out.push(F('warn', 'tooltips', `The tip "${key}" is too long for the card (${all.join(' ').length} letters).`, at));
    if (textWidth(String(t.title)) > T.TIP_W - 16) out.push(F('warn', 'tooltips', `The tip "${key}": its title takes two lines.`, at));
    const rows = T.tipLines(t, 200);                 // the narrowest card (a 360 px phone at the UI scale, with margins)
    if (rows.length > 22) out.push(F('warn', 'tooltips', `The tip "${key}" runs to ${rows.length} lines on a small phone (at most 22 with its HOW and handbook line).`, at));
    for (const s of all){ const v = String(s);
      if (/\.\.\.|…/.test(v)) out.push(F('error', 'tooltips', `The tip "${key}" uses "...": every text is shown in full.`, at));
      if (!GLYPHS.test(String(v).replace(/«G»|«g\^?»|«O»/g, 'Godhand')))      /* (the guild's mark is filled with its name when drawn, sim/guildname.js) */ out.push(F('error', 'tooltips', `The tip "${key}" has a letter the font lacks: "${[...v].filter(c => !GLYPHS.test(c)).join('')}".`, at));
      if (/undefined|null|NaN|\[object/.test(v)) out.push(F('error', 'tooltips', `The tip "${key}" shows "${(v.match(/undefined|null|NaN|\[object/) || [''])[0]}".`, at));
      if (/\btap a building\b|\bDC ?\d|natural 20/i.test(v)) out.push(F('warn', 'tooltips', `The tip "${key}" breaks a text rule: "${v}".`, at)); }
    for (const f of ['what', 'forWhat', 'how', 'more']) if (t[f] && !/[.!?"]$/.test(String(t[f]).trim())) out.push(F('warn', 'tooltips', `The tip "${key}": its ${f} does not end its sentence.`, at));
  }
  for (const k of T.tipKeys()) check(k, T.tipOf(k));
  if (!out.length) out.push(F('info', 'tooltips', `${T.tipKeys().length} tips in the glossary, every one complete and within the card.`, at));
  return out;
}

/* every key the views write is in the glossary (a typo would open nothing) */
export async function keys(){ return keysIn(srcFiles('src/view'), read); }
/* the tip keys the files given ask for (read by readFn) that the glossary lacks: keys()'s own test, also run by its canary (iq-m5-213) */
export async function keysIn(files, readFn){
  const out = [], T = await imp('src/view/tips.js'), K = new Set(T.tipKeys()), prefixes = new Set([...K].map(k => k.includes(':') ? k.split(':')[0] + ':' : null).filter(Boolean));
  for (const f of files){ const src = readFn(f), seen = new Set();
    const pats = [/\btip:\s*'([^'\n]+)'(\s*\+)?/g, /withTip\(\s*'([^'\n]+)'(\s*\+)?/g, /\btipT\([^;\n]*?, '(?:left|right|center)', '([^'\n]+)'(\s*\+)?/g, /\btipHit\([^;\n]*?, '([^'\n]+)'(\s*\+)?\)/g, /\btb\([^;\n]*?, \d+, '([^'\n]+)'(\s*\+)?\)/g, /\bh\.tip\(\s*'([^'\n]+)'(\s*\+)?/g];
    for (const re of pats) for (const m of src.matchAll(re)){ const k = m[1], cat = !!m[2]; if (seen.has(k)) continue; seen.add(k);
      if (cat){ if (!prefixes.has(k) && !K.has(k)) out.push(F('error', 'tooltips', `${f} builds tip keys from "${k}", but no tip starts with it.`, f)); }
      else if (!K.has(k) && !T.tipOf(k)) out.push(F('error', 'tooltips', `${f} asks for the tip "${k}", which the glossary does not have.`, f, 'Add it to TIPS in src/view/tips.js, or fix the key.')); } }
  return out;
}
