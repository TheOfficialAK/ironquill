// Checks for iq-m5-066e: the guild's name everywhere and its banner (the user, 1 Nov: "Make sure any changes to guild
// names changes across all conversations text and dialogue. We should be able to change the guild banner design as well.")
//   static  no line the player reads hard-codes the guild's name: "Ironquill" in the source is only the game's title
//           ("How Ironquill plays", "How to play Ironquill", the title card); no person is named Ironquill (iq-m5-067e,
//           the user, 1 Nov: "the guild name should just be the guild name without ties": Oswin's family name is the
//           realm's own, «O»); a new guild is Godhand (DEFAULT_NAME)
//   data    every written line (conversations, mutterings, barks, scenes, the wall's parts, tips, the handbook, skills,
//           items, relics, sites) read with a new name has no old name in it; the mark fills right (articles, "'s",
//           capitals, the wall's lower case); the banner's divisions and emblems all draw, each emblem a different
//           shape at each size, every one with a tip and the handbook's page
//   sim     a guild played for weeks is renamed mid-play and played on: every line in the save (the feed, the wall, the
//           journal, rivals' deeds and memories, trophies, items, auction and Games results) read as the player reads it
//           says the new name, never the old; the rename changes nothing in the simulation (the same guild played on
//           unrenamed matches it in everything but the name: no random stream moved); an old save that baked the name
//           in is swept once; the banner's design never touches the simulation
//   iq-m5-067e  a fresh guild is Godhand; an old save still called Ironquill becomes Godhand once, a renamed one keeps
//           its name; Oswin's family name is drawn per realm from its seed (several across seeds, the same twice for one
//           realm, kept in g.realm.founder), an old save's "Oswin Ironquill" swept to it once; no surname hard-coded
import path from 'path';
import { ROOT, F, srcFiles, read, literals } from './lib.mjs';
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));
const OK_LIT = /How Ironquill plays|play Ironquill|^IRONQUILL$|ironquill[.-]/;      // (IRONQUILL: the game's title on the title card)
const NEW = 'The Silver Hand Of Varrow';

export async function stat(){
  const out = [];
  for (const f of srcFiles()){ if (f === 'src/sim/guildname.js') continue;
    for (const {s, line} of literals(read(f))){ if (!/ironquill/i.test(s) || OK_LIT.test(s)) continue;
      out.push(F('error', 'guildname', `A line hard-codes the guild's name: "${s.slice(0, 90)}"`, `${f}:${line}`, 'Use the guild\'s mark «G» (sim/guildname.js), filled with its name when drawn.')); } }
  if (!out.length) out.push(F('info', 'guildname', 'No line the player reads hard-codes the guild\'s name.', 'src'));
  return out;
}

export async function data(){
  const out = [], GN = await imp('src/sim/guildname.js'), at = 'src/sim/guildname.js';
  const fill = s => GN.fillGuild(String(s), NEW);
  // the mark fills right
  // (the name exactly as written, never an article put before it: the user, 3 Nov, "the guild is just Godhand"; a name the
  // player began with "The" keeps its own)
  const cases = [['For the «G».', 'For The Silver Hand Of Varrow.'], ['The «G»\'s name', 'The Silver Hand Of Varrow\'s name'], ['«G» Hall', 'The Silver Hand Of Varrow Hall'], ['THE «G» GAMES', 'THE SILVER HAND OF VARROW GAMES'], ['raided «g»', 'raided the silver hand of varrow'], ['at the «g» hall', 'at the silver hand of varrow hall'], ['«g^» again', 'The silver hand of varrow again'], ['Road\'s closed, «G».', 'Road\'s closed, The Silver Hand Of Varrow.'], ['Hear the saga of «G»!', 'Hear the saga of The Silver Hand Of Varrow!']];
  for (const [a, b] of cases) if (fill(a) !== b) out.push(F('error', 'guildname', `"${a}" fills as "${fill(a)}", not "${b}".`, at));
  if (GN.fillGuild('the «G» hall', 'Wolves') !== 'Wolves hall' || GN.fillGuild('For the «G».', 'Godhand') !== 'For Godhand.' || GN.fillGuild('«G»\'s banner', 'Wolves') !== 'Wolves\' banner') out.push(F('error', 'guildname', 'A plain name or one ending in s fills wrong.', at));
  // every table of written lines, read with a new name
  const bad = [], look = (where, s) => { if (typeof s !== 'string') return; if (/\bOswin [A-Z][a-z]/.test(s)) bad.push(`${where}: Oswin's family name written in, not the realm's («O»): "${s.slice(0, 80)}"`); const t = fill(s); if (/\bIronquill\b/i.test(t.replace(/How Ironquill plays|play Ironquill/g, ''))) bad.push(`${where}: "${t.slice(0, 80)}"`); if (/«|»/.test(t)) bad.push(`${where}: a mark left unfilled: "${t.slice(0, 80)}"`); if (/\b(the|teh) the\b/i.test(t)) bad.push(`${where}: the article doubled: "${t.slice(0, 80)}"`); };
  const walk = (where, v, d = 0) => { if (d > 8 || v == null) return; if (typeof v === 'string') return look(where, v); if (typeof v === 'function') return; if (Array.isArray(v)){ v.forEach(x => walk(where, x, d + 1)); return; } if (typeof v === 'object') for (const x of Object.values(v)) walk(where, x, d + 1); };
  const mods = {'src/sim/banter.js': ['CONVOS', 'SOLO', 'EQUIP', 'THEMES'], 'src/sim/talk.js': null, 'src/sim/voices.js': ['VOICES', 'ACT_SAY'], 'src/sim/chitchat.js': null, 'src/sim/wall.js': ['WALL_CORE'], 'src/sim/scene.js': ['SCENES'],
    'src/sim/events.js': ['EVENTS'], 'src/sim/arcs.js': ['ARCS'], 'src/sim/skills.js': ['SKILLS'], 'src/sim/items.js': null, 'src/sim/relics.js': ['RELICS'], 'src/sim/realm.js': ['SITES', 'HALL'], 'src/view/tips.js': ['TIPS'], 'src/view/handbook.js': ['HANDBOOK'],
    'src/sim/treasury.js': ['TRE_ITEMS', 'TREASURY_TIPS'], 'src/sim/happen.js': ['PIECES'], 'src/view/hallmap.js': ['HALL_LINES']};
  for (const [f, keys] of Object.entries(mods)){ let M; try { M = await imp(f); } catch (e) { out.push(F('warn', 'guildname', `Could not load ${f}: ${e.message}`, f)); continue; }
    for (const [k, v] of Object.entries(M)) if (!keys || keys.includes(k)) walk(`${f} ${k}`, v); }
  for (const b of bad.slice(0, 12)) out.push(F('error', 'guildname', `With the guild renamed a line still reads ${b}`, 'tables'));
  // no rendered line puts "the" before the guild's name (the user, 3 Nov: "why is it called The Godhand btw, the guild is just Godhand")
  { const arts = []; const seeArt = (where, v, d = 0) => { if (d > 8 || v == null) return; if (typeof v === 'string'){ if (v.indexOf('«') >= 0){ const t = GN.fillGuild(v, 'Godhand'), u = GN.fillGuild(v, 'The Silver Hand');
        if (/\bthe godhand\b/i.test(t) || /\bthe the silver hand\b/i.test(u)) arts.push(`${where}: "${t.slice(0, 80)}"`); } return; }
      if (typeof v === 'function') return; if (Array.isArray(v)){ v.forEach(x => seeArt(where, x, d + 1)); return; } if (typeof v === 'object') for (const x of Object.values(v)) seeArt(where, x, d + 1); };
    for (const [f, keys] of Object.entries(mods)){ let M; try { M = await imp(f); } catch (e) { continue; } for (const [k, v] of Object.entries(M)) if (!keys || keys.includes(k)) seeArt(`${f} ${k}`, v); }
    for (const a of arts.slice(0, 12)) out.push(F('error', 'guildname', `A line puts "the" before the guild's name: ${a}`, 'tables', 'The name is said exactly as the player wrote it (sim/guildname.js fillGuild).'));
    // and in the source's own lines: no literal "the Godhand" anywhere the player reads
    for (const f of srcFiles()){ if (f === 'src/sim/guildname.js') continue; for (const {s: lit, line} of literals(read(f))) if (/\bthe Godhand\b/i.test(lit)) out.push(F('error', 'guildname', `A line writes "the Godhand": "${lit.slice(0, 80)}"`, `${f}:${line}`, 'The guild is Godhand, never "the Godhand".')); } }
  if (bad.length > 12) out.push(F('error', 'guildname', `${bad.length - 12} more lines like these.`, 'tables'));
  // the banner: every division and emblem draws, the emblems differ, tips and the handbook
  const BA = await imp('src/view/bannerart.js'), T = await imp('src/view/tips.js'), H = await imp('src/view/handbook.js'), bat = 'src/view/bannerart.js';
  for (const sz of [5, 9]){ const seen = new Map();
    for (const e of BA.EMBLEMS.filter(q => q.id !== 'none')){ const m = BA.emblemMask(e.id, sz); if (!m || m.length !== sz || m.some(r => r.length !== sz)) { out.push(F('error', 'banner', `The emblem ${e.id} has no ${sz}x${sz} drawing.`, bat)); continue; }
      const k = m.join('/'); if (seen.has(k)) out.push(F('error', 'banner', `The emblems ${seen.get(k)} and ${e.id} are drawn the same at ${sz} px.`, bat)); seen.set(k, e.id);
      const n = m.join('').split('#').length - 1; if (n < sz || n > sz*sz*.75) out.push(F('warn', 'banner', `The emblem ${e.id} at ${sz} px is ${n < sz ? 'too thin to read' : 'a blob'} (${n} pixels).`, bat)); } }
  if (BA.EMBLEMS.filter(e => e.player).length < 10) out.push(F('error', 'banner', 'Fewer than ten emblems for the player.', bat));
  if (BA.DIVISIONS.length < 6) out.push(F('error', 'banner', 'Fewer than six divisions.', bat));
  for (const d of BA.DIVISIONS){ const toned = new Set(); for (let y = 0; y < 12; y++) for (let x = 0; x < 10; x++) toned.add(BA.toneAt({div: d.id, em: 'none'}, x, y, 10, 12)); if (d.id !== 'plain' && toned.size < 2) out.push(F('error', 'banner', `The division ${d.id} shows one colour at 10 by 12.`, bat)); }
  for (const k of ['banner', 'banner:division', 'banner:emblem']){ const t = T.tipOf ? T.tipOf(k) : T.TIPS[k]; if (!t) out.push(F('error', 'banner', `No tip for ${k}.`, 'src/view/tips.js')); else if (!t.how) out.push(F('error', 'banner', `The tip ${k} has no HOW.`, 'src/view/tips.js')); }
  if (!H.HANDBOOK.some(p => /banner/i.test(p.what + p.you))) out.push(F('error', 'banner', 'No handbook page says how to design the banner.', 'src/view/handbook.js'));
  if (!out.length) out.push(F('info', 'guildname', 'Every written line follows the guild\'s name; the banner has its divisions, emblems, tips and page.', at));
  return out;
}

/* every string in a save, as the player reads it */
const strings = (v, out = [], d = 0) => { if (d > 14 || v == null) return out; if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(x => strings(x, out, d + 1)); else if (typeof v === 'object') for (const x of Object.values(v)) strings(x, out, d + 1); return out; };
export async function sim(opts = {}){
  const out = [], GN = await imp('src/sim/guildname.js'), G = await imp('src/sim/guild.js'), { HOUR } = await imp('src/sim/realm.js'), at = 'src/sim/guildname.js';
  const DAYS = opts.days || 24, CUT = Math.floor(DAYS*.6);
  for (const seed of [4411, 9137]){
    // played to the cut, then on from there twice, one after the other (two guilds at once would share the world's
    // tables): once as it was (B), once renamed with its banner redrawn (A)
    const P0 = await player(seed); for (let h = 0; h < CUT*24; h++) P0.advance(HOUR); const S = JSON.stringify(P0.g), old = P0.g.name || GN.DEFAULT_NAME;
    if (old !== 'Godhand') out.push(F('error', 'guildname', `A fresh guild is called ${old}, not Godhand.`, 'src/sim/guild.js fixGuild'));
    const from = async (rename) => { const P = await player(seed); for (const k of Object.keys(P.g)) delete P.g[k]; Object.assign(P.g, G.fixGuild(JSON.parse(S)));
      if (rename){ GN.renameGuild(P.g, NEW); P.g.heraldry = {div: 'quarterly', em: 'stag'}; } for (let h = CUT*24; h < DAYS*24; h++) P.advance(HOUR); GN.setGuildName(GN.DEFAULT_NAME); return P; };
    const B = await from(false), A = await from(true);
    const all = strings(A.g), wrong = all.map(s => GN.fillGuild(s, NEW)).filter(s => new RegExp('\\b(' + old + '|Ironquill)\\b', 'i').test(s));
    const twice = all.filter(s => s.includes('«')).map(s => GN.fillGuild(s, NEW)).filter(s => /\b(the|teh) the\b/i.test(s)); for (const s of twice.slice(0, 4)) out.push(F('error', 'guildname', `A line doubles the article before the new name: "${s.slice(0, 100)}"`, `seed ${seed}`));
    { const arted = all.filter(s => s.includes('«')).map(s => GN.fillGuild(s, 'Godhand')).filter(s => /\bthe Godhand\b/i.test(s)); for (const s of [...new Set(arted)].slice(0, 4)) out.push(F('error', 'guildname', `A line the player reads puts "the" before the guild's name: "${s.slice(0, 100)}"`, `seed ${seed}`)); }
    for (const s of wrong.slice(0, 6)) out.push(F('error', 'guildname', `After the rename a line still says ${old}: "${s.slice(0, 100)}"`, `seed ${seed}`));
    const baked = all.filter(s => s.includes(NEW) && s !== NEW); for (const s of baked.slice(0, 4)) out.push(F('error', 'guildname', `A line baked the new name in (it would not follow the next rename): "${s.slice(0, 100)}"`, `seed ${seed}`));
    // nothing moved: the same guild with only its name and banner told apart
    const norm = g => { const c = JSON.parse(JSON.stringify(g, (k, v) => typeof v === 'number' && v > 1e12 ? 0 : v)); delete c.name; delete c.heraldry; return JSON.stringify(c); };      // (an item's 'at' is the wall clock when it was made, not the game's)
    if (norm(A.g) !== norm(B.g)){ const a = norm(A.g), b = norm(B.g); let i = 0; while (i < a.length && a[i] === b[i]) i++;
      out.push(F('error', 'guildname', `The rename (or the banner) changed the simulation: "...${a.slice(Math.max(0, i - 60), i + 40)}" against "...${b.slice(Math.max(0, i - 60), i + 40)}"`, `seed ${seed}`)); }
    const feed = (A.g.realm.feed || []).length, wall = (A.g.realm.wall || []).length;
    if (!out.some(f => f.sev === 'error')) out.push(F('info', 'guildname', `Seed ${seed}: renamed on day ${CUT} and played to day ${DAYS}: ${all.length} lines in the save (${feed} in the feed, ${wall} on the wall), none says ${old}; the simulation matched the unrenamed guild.`, `seed ${seed}`));
  }
  // an old save that baked the name in (a renamed guild): swept once, its name kept, Oswin given the realm's family name
  const g = G.newGuild(); const o = JSON.parse(JSON.stringify(g)); delete o.gname66e; delete o.godhand67e; delete o.realm.founder; o.name = 'Grey Lanterns';
  o.realm.feed = [{day: 2, text: 'Grey Lanterns ambushed a party of the Gilded Horn.'}, {day: 3, text: 'The archivist reads Oswin Ironquill\'s own hand.'}, {day: 4, text: 'Their raid on the Ironquill hall was beaten off.'}];
  o.realm.wall = [{id: 1, who: 'The Gilded Horn', text: 'raided grey lanterns, would again'}];
  const n = G.fixGuild(o), fam = n.realm.founder, s = strings(Object.assign({}, n, {name: null})).map(x => GN.fillGuild(x, 'Night Owls')).join('\n');
  if (/Grey Lanterns|grey lanterns|the Ironquill hall/.test(s)) out.push(F('error', 'guildname', `An old save keeps the name it baked in: ${s.match(/.{0,30}(Grey Lanterns|grey lanterns|the Ironquill hall).{0,20}/)[0]}`, 'src/sim/guild.js fixGuild'));
  if (/Ironquill/.test(s)) out.push(F('error', 'guildname', `An old save still names someone Ironquill: ${s.match(/.{0,30}Ironquill.{0,20}/)[0]}`, 'src/sim/guildname.js founderSweep'));
  if (!fam || !new RegExp(`Oswin ${fam}'s own hand`).test(s)) out.push(F('error', 'guildname', `The sweep did not give Oswin the realm's family name (${fam}).`, 'src/sim/guildname.js founderSweep'));
  if (n.name !== 'Grey Lanterns') out.push(F('error', 'guildname', 'The sweep changed a renamed guild\'s own name.', 'src/sim/guild.js fixGuild'));
  // an old save never renamed: Ironquill becomes Godhand once; a guild later renamed Ironquill by the player keeps it
  { const u = JSON.parse(JSON.stringify(g)); delete u.gname66e; delete u.godhand67e; u.name = 'Ironquill'; u.realm.feed = [{day: 4, text: 'Their raid on the Ironquill hall was beaten off.'}];
    const m = G.fixGuild(u); if (m.name !== 'Godhand') out.push(F('error', 'guildname', `An unrenamed old save is called ${m.name}, not Godhand.`, 'src/sim/guild.js fixGuild'));
    if (GN.fillGuild(m.realm.feed[0].text, m.name) !== 'Their raid on Godhand hall was beaten off.') out.push(F('error', 'guildname', `An unrenamed old save's line reads "${GN.fillGuild(m.realm.feed[0].text, m.name)}".`, 'src/sim/guild.js fixGuild'));
    m.name = 'Ironquill'; const m2 = G.fixGuild(JSON.parse(JSON.stringify(m))); if (m2.name !== 'Ironquill') out.push(F('error', 'guildname', 'A guild the player named Ironquill was renamed again on load (the change must happen once).', 'src/sim/guild.js fixGuild')); }
  // Oswin's family name: the realm's own, from its seed, several across realms, the same for one realm, kept
  { const N = await imp('src/sim/names.js'), fams = new Set(), at2 = 'src/sim/names.js founderFamily';
    for (let k = 0; k < 40; k++){ const sd = 1000 + k*7919, a = N.founderFamily(sd); if (a !== N.founderFamily(sd)) out.push(F('error', 'guildname', `Oswin's family name changes for the same realm (seed ${sd}).`, at2)); fams.add(a); }
    if (fams.size < 8) out.push(F('error', 'guildname', `Oswin's family name hardly varies: ${fams.size} names over 40 realms.`, at2));
    if ([...fams].some(f => /ironquill|godhand/i.test(f))) out.push(F('error', 'guildname', 'Oswin\'s family name can be the guild\'s or the game\'s.', at2));
    const a = G.newGuild(), b = G.fixGuild(JSON.parse(JSON.stringify(a))); if (a.realm.founder !== N.founderFamily(a.realm.seed) || b.realm.founder !== a.realm.founder) out.push(F('error', 'guildname', 'A realm\'s founder name is not kept from its seed across a load.', 'src/sim/guild.js fixGuild'));
    GN.setFounderName(a.realm.founder); const line = GN.fillGuild('This crypt was sealed by Oswin «O».', 'Godhand') + ' ' + GN.fillGuild('THE «O» SEAL', 'Godhand');
    if (line !== `This crypt was sealed by Oswin ${a.realm.founder}. THE ${a.realm.founder.toUpperCase()} SEAL`) out.push(F('error', 'guildname', `The founder's mark fills as "${line}".`, at));
    if (!out.some(f => f.sev === 'error')) out.push(F('info', 'guildname', `A fresh guild is Godhand; an old unrenamed save becomes Godhand once, a renamed one keeps its name; Oswin's family name over 40 realms: ${[...fams].slice(0, 8).join(', ')}... (${fams.size} in all), the same for each realm.`, at2)); }
  return out;
}
