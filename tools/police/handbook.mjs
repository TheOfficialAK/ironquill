// HOW and the Guild's Handbook (iq-m5-044; the user, 31 Oct: "what exactly is a curio and how do we get them? please
// ensure each feature or part of the game is well explained so we know how to actually play or complete").
//   how       every tip the player can meet says how to get it, use it or complete it (its HOW), unless it is of a kind
//             that only describes (tips.js NO_HOW: the weather, elements, monster traits, ledger lines); every HOW
//             is in the font's letters, ends its sentence, and keeps the text rules
//   pages     every handbook page in its short form (iq-m5-329, pages below): what it is, one to four key points each
//             leading to a tip or a page, where, and a GO THERE that opens a real screen; "How Ironquill plays" first
//   features  every feature of the game (FEATURE_FILES below: each with the system that runs it) has a page, and every
//             tab and button the pages send the player to is named on some page's WHERE TO LOOK
//   wording   no "tap a building", no counts of quest steps or dungeon rooms (the road and the dungeons keep their
//             mystery), British spelling, no "...", plain words (no dice jargon)
//   links     every page a tip links to exists, and most tips link to one
import fs from 'fs';
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const GLYPHS = /^[A-Za-z0-9 .,:;\-–+%/()!?"·×*[\]=<>&#']*$/;
/* every feature, the page it must have, and the system that runs it (a feature whose system is gone is flagged too) */
const FEATURE_FILES = {'the river in flood': 'src/sim/flood.js', 'run cards': 'src/sim/runcards.js', 'types of hero': 'src/sim/types.js', 'names and marks': 'src/view/namelook.js', 'boss mechanics': 'src/sim/bossmech.js', 'a master\'s ways': 'src/sim/bossmech.js', 'the version button': 'src/view/update.js', 'two saves': 'src/sim/twosaves.js', 'legendary powers': 'src/sim/powers.js', 'the Armourer\'s Roll': 'src/sim/forge.js', imprinting: 'src/sim/forge.js', 'find the Company': 'src/main.js', 'peeking in': 'src/view/citymap.js', auras: 'src/sim/delve.js', 'mythic monsters': 'src/sim/delve.js', 'mythic masters': 'src/view/mythicart.js', 'floor conditions': 'src/sim/ladder.js', 'dungeon happenings': 'src/sim/delve.js', 'puzzle twists': 'src/sim/delve.js', 'under-vaults': 'src/sim/changes.js', 'what\'s new': 'src/sim/ladder.js', 'guild name': 'src/sim/guildname.js', banner: 'src/view/bannerart.js', 'founded villages': 'src/sim/villages.js', roads: 'src/sim/roads.js', monuments: 'src/sim/monuments.js', wishes: 'src/sim/wishes.js', trainers: 'src/sim/trainers.js', squires: 'src/sim/squires.js',
  wings: 'src/sim/wings.js', estates: 'src/sim/estates.js', livery: 'src/sim/livery.js', patronage: 'src/sim/houses.js', scholars: 'src/sim/scholars.js', 'trade ventures': 'src/sim/ventures.js', company: 'src/sim/company.js', 'next stop': 'src/sim/company.js', speed: 'src/main.js', renown: 'src/sim/realm.js', grades: 'src/sim/realm.js', jobs: 'src/sim/hall.js', scars: 'src/sim/people.js', wages: 'src/sim/steward.js', steward: 'src/sim/steward.js', charter: 'src/sim/steward.js', 'time away': 'src/main.js', rank: 'src/sim/realm.js', 'end game': 'src/sim/endgame.js',
  contracts: 'src/sim/run.js', 'Deathmark battles': 'src/sim/run.js', puzzles: 'src/sim/puzzles.js', 'side wings': 'src/sim/sprawl.js', 'quest dungeons': 'src/sim/questdungeons.js', captives: 'src/sim/questrun.js', escorts: 'src/sim/questrun.js', 'stolen relics': 'src/sim/questdungeons.js', 'secret rooms': 'src/sim/sprawl.js', heroes: 'src/sim/people.js', wounds: 'src/sim/rejoin.js', skills: 'src/sim/skills.js', 'skill books': 'src/sim/skills.js',
  gear: 'src/sim/items.js', 'worn gear': 'src/sim/wear.js', mending: 'src/sim/wear.js', stash: 'src/sim/guild.js', forge: 'src/sim/forge.js', gems: 'src/sim/forge.js', masters: 'src/sim/forge.js', hall: 'src/sim/hallgrid.js', rooms: 'src/sim/hall.js',
  household: 'src/sim/household.js', ledger: 'src/sim/ledger.js', 'treasure room': 'src/sim/vault.js', raids: 'src/sim/vault.js', relics: 'src/sim/relics.js', trophies: 'src/sim/vault.js',
  bestiary: 'src/sim/monsters.js', 'named monsters': 'src/sim/monsters.js', squads: 'src/sim/squads.js', towns: 'src/sim/life.js', services: 'src/sim/services.js', 'town standing': 'src/sim/places.js',
  'Red Rifts': 'src/sim/redrift.js', 'dungeon sizes': 'src/sim/trip.js', couriers: 'src/sim/couriers.js', 'forward camps': 'src/sim/camps.js', pack: 'src/sim/pack.js', curios: 'src/sim/curios.js', signatures: 'src/sim/places.js', feasts: 'src/sim/places.js',
  'the deep seam': 'src/sim/placescenes.js', 'the Long Hunt': 'src/sim/placescenes.js', "the King's Lists": 'src/sim/placescenes.js', legends: 'src/sim/legends.js', journal: 'src/sim/arcs.js',
  quests: 'src/sim/life.js', houses: 'src/sim/houses.js', cult: 'src/sim/cult.js', treasury: 'src/sim/treasury.js', 'town works': 'src/sim/works.js', rebuilding: 'src/sim/works.js', commissions: 'src/sim/forge.js', 'scar care': 'src/sim/town.js', 'chapter houses': 'src/sim/chapter.js', auction: 'src/sim/auction.js', 'the Games': 'src/sim/tourneyevents.js', titles: 'src/sim/fametitles.js', 'crusade fund': 'src/sim/cult.js', rivals: 'src/sim/rivals.js', requests: 'src/sim/rivals.js', travel: 'src/sim/travel.js', mounts: 'src/sim/town.js',
  'map room': 'src/sim/hall.js', events: 'src/sim/events.js', 'changing world': 'src/sim/changes.js',
  // the second batch of more to do in every place (iq-m5-047)
  'court day': 'src/sim/pastimes.js', 'launch day': 'src/sim/pastimes.js', 'the Anvil Trial': 'src/sim/pastimes.js', 'the skald\'s saga': 'src/sim/pastimes.js', 'the stilt races': 'src/sim/life.js', 'the Grey regatta': 'src/sim/pastimes.js',
  'named ships': 'src/sim/pastimes.js', forgemarks: 'src/sim/pastimes.js', 'the barrow watch': 'src/sim/pastimes.js', colts: 'src/sim/pastimes.js', 'the wisps': 'src/sim/pastimes.js', 'the charcoal clamp': 'src/sim/pastimes.js',
  // rare skills, tomes and deeds (iq-m5-312): the page of their own and the book under COLLECTIONS
  'rare skills': 'src/sim/skills.js', 'mastery tomes': 'src/sim/skills.js', 'deeds of legend': 'src/sim/skills.js', 'the rite of the Ascended': 'src/sim/arcs.js', 'tomes and deeds': 'src/sim/tomebook.js',
  'the flock': 'src/sim/pastimes.js', 'the lifeboat': 'src/sim/pastimes.js', 'village wakes': 'src/sim/pastimes.js', 'the prize ring': 'src/sim/pastimes.js', 'local names': 'src/sim/epithets.js', 'friends in town': 'src/sim/friends.js'};
/* the screens, tabs and buttons a player is sent to: each must be named where a page says where to look */
const PLACES_ON_SCREEN = ['COMPANY', 'HEROES', 'MAP', 'HALL', 'GUILD', 'STASH', 'TAVERN', 'BUILD', 'TREASURE ROOM', 'TROPHIES', 'CHARTER', 'LEDGER', 'HOUSEHOLD', 'THE STORY', 'COURIERS', 'BESTIARY', 'NOBLE HOUSES', 'WHAT THEY SAY', 'PACK', 'SQUADS',
  'TREASURY', 'NOTICES', 'RAIDS AND RANKINGS', 'CABINET', 'BANNER', 'HANDBOOK', 'QUESTS', 'THE END GAME',
  'SERVICES', 'LEGENDS', 'RELICS', 'COMPANY', 'READY', 'WATCH', 'FORWARD CAMP', 'THE CABINET OF CURIOSITIES', 'OPEN THE FORGE'];
/* old paths (iq-m5-176, the Guild screen as tiles and one quest book): a page or tip naming one sends the player nowhere */
const OLD_PATH = /\bGuild Board\b|\bGUILD BOARD\b|\b(CHARTER|HOUSEHOLD|COURIERS|JOURNAL|BESTIARY|HOUSES|WALL|NOTICES|TREASURY|ROOMS) tab\b|\bTHE HALL tab\b|\bJOURNAL\b|\bboard's (HOUSES|WALL|NOTICES|BESTIARY)\b|\bjournal's (LEGENDS|QUESTS)\b|\b[Tt]ap the rank on the Guild screen\b|\bRUNNING THE GUILD\b|\bTHE GUILD'S LOOK\b|\b(?:under|in) (?:THE WORLD|OTHER GUILDS|HELP) (?:on|\(on|\(the) (?:the )?Guild screen\b|\bGUILD, (?:THE WORLD|OTHER GUILDS|HELP)\b/;      /* (the old Guild groups, the menu tree pass, 15 Dec) */
const COUNTS = /\b\d+\s*(of|\/)\s*\d+\s*(steps?|rooms?|acts?)\b|\b(rooms?|steps?) (left|to go|remain)|\bhow many (rooms|steps) (are )?(left|remain)|\bstep \d+ of\b/i;
const AMERICAN = /\b(armor|honor|colors?|favor|gray|neighbor|theater|defense|traveler|marveled|center)\b/;
export async function data(){
  const out = [], T = await imp('src/view/tips.js'), H = await imp('src/view/handbook.js'), at = 'src/view/tips.js', hb = 'src/view/handbook.js';
  const words = (where, s, key) => { const v = String(s);
    if (/\btap a building\b/i.test(v)) out.push(F('error', 'how', `${key} says "tap a building": buildings stay shut; hints describe only what works.`, where));
    if (OLD_PATH.test(v)) out.push(F('error', 'how', `${key} sends the player to a tab or plate that no longer exists: "${(v.match(OLD_PATH) || [''])[0]}".`, where, 'The Guild screen is tiles since iq-m5-176 (CHARTER, TREASURY, LEDGER, HOUSEHOLD, COURIERS, THE STORY, NOTICES, THE WALL, BESTIARY, NOBLE HOUSES, OTHER GUILDS, CABINET, BANNER, HANDBOOK), and the journal is the quest book.'));
    if (COUNTS.test(v)) out.push(F('error', 'how', `${key} counts quest steps or dungeon rooms: "${v.slice(0, 90)}"`, where, 'The road and the dungeons keep their mystery: say how to look, never how many.'));
    if (AMERICAN.test(v)) out.push(F('warn', 'how', `${key} uses American spelling: "${v.slice(0, 80)}"`, where));
    if (/\.\.\.|…/.test(v)) out.push(F('error', 'how', `${key} uses "...": every text is shown in full.`, where));
    if (!GLYPHS.test(String(v).replace(/«G»|«g\^?»|«O»/g, 'Godhand')))      /* (the guild's mark is filled with its name when drawn, sim/guildname.js) */ out.push(F('error', 'how', `${key} has a letter the font lacks: "${[...v].filter(c => !GLYPHS.test(c)).join('')}".`, where));
    if (/undefined|null|NaN|\[object/.test(v)) out.push(F('error', 'how', `${key} shows "${(v.match(/undefined|null|NaN|\[object/) || [''])[0]}".`, where));
    if (/\bnatural (20|1)\b|\bDC ?\d|\bd20\b|saving throw|perception check/i.test(v)) out.push(F('warn', 'how', `${key} uses dice jargon: "${v.slice(0, 80)}"`, where)); };
  // how: every tip that is not of a describing kind
  let withHow = 0, linked = 0; const keys = T.tipKeys(), noHow = [];
  for (const k of keys){ const t = T.tipOf(k); if (!t) continue; if (t.page) linked++;
    if (t.page && !H.pageById(t.page)) out.push(F('error', 'how', `The tip "${k}" leads to a handbook page "${t.page}" that does not exist.`, at));
    if (T.NO_HOW.some(p => k.startsWith(p))) continue;
    if (!t.how){ noHow.push(k); continue; } withHow++;
    words(at, t.how, `The HOW of "${k}"`);
    if (!/[.!?"]$/.test(String(t.how).trim())) out.push(F('warn', 'how', `The HOW of "${k}" does not end its sentence.`, at)); }
  for (const k of noHow) out.push(F('error', 'how', `"${k}" can be got, used or completed but its tip has no HOW: the player cannot learn how.`, at, 'Add it to HOW in src/view/tips.js, or make howFor cover its kind.'));
  // an item, a gem and every skill as the game makes them
  { const IT = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), r = RNG.rng(11);
    for (const slot of IT.SLOTS){ const it = IT.makeItem(r, 40, 0, 'epi', {slot}), t = T.tipOf({item: it}); if (!t || !t.how) out.push(F('error', 'how', `The item ${it.name} has no HOW.`, at)); }
    if (!(T.tipOf({gem: {k: 'onyx', t: 2, fam: 'beast'}}) || {}).how) out.push(F('error', 'how', 'A gem\'s tip has no HOW.', at)); }
  // the pages, short (iq-m5-329): WHAT IT IS, one to four key points each leading to a tip or a page, WHERE, and a GO
  // THERE that opens a screen that exists; "How Ironquill plays" first, Common questions near the start, every answer
  // leading to a page; no line longer than the card holds well (LINE letters)
  out.push(...(await pages(H, T, words)));
  // every feature has its page, and its system still exists
  for (const [f, file] of Object.entries(FEATURE_FILES)){
    const id = H.FEATURES[f]; if (!id || !H.pageById(id)) out.push(F('error', 'handbook', `The feature "${f}" has no handbook page.`, hb, 'Add a page to HANDBOOK and map it in FEATURES.'));
    if (!fs.existsSync(path.join(ROOT, file))) out.push(F('warn', 'handbook', `The feature "${f}" names ${file}, which is gone: is the page still true?`, 'tools/police/handbook.mjs')); }
  for (const f of Object.keys(H.FEATURES)) if (!FEATURE_FILES[f]) out.push(F('info', 'handbook', `The handbook maps "${f}", which the policing's feature list does not know.`, 'tools/police/handbook.mjs'));
  const whereAll = H.HANDBOOK.map(p => p.where + ' ' + p.you).join(' ');
  for (const s of PLACES_ON_SCREEN) if (!whereAll.includes(s)) out.push(F('warn', 'handbook', `No handbook page sends the player to ${s}.`, hb));
  // the page links: every one exists
  for (const [k, id] of Object.entries(H.PAGE_KEYS.KEY_PAGE)) if (!H.pageById(id)) out.push(F('error', 'handbook', `The tip "${k}" is mapped to a page "${id}" that does not exist.`, hb));
  for (const [k, id] of Object.entries(H.PAGE_KEYS.PREFIX_PAGE)) if (!H.pageById(id)) out.push(F('error', 'handbook', `Tips "${k}..." are mapped to a page "${id}" that does not exist.`, hb));
  if (linked < keys.length*.9) out.push(F('warn', 'handbook', `Only ${linked} of ${keys.length} tips lead to a handbook page.`, hb));
  out.push(...(await rareWays()));      // rare skills, tomes and deeds on their own page (iq-m5-312)
  if (!out.some(f => f.sev === 'error')) out.push(F('info', 'how', `${withHow} tips say how to get, use or complete their thing (${keys.length - withHow - noHow.length} only describe); ${H.HANDBOOK.length} handbook pages, ${Object.keys(FEATURE_FILES).length} features each with a page; ${linked} tips lead to their page.`, at));
  return out;
}

/* the handbook's pages in their short form (iq-m5-329): the checks of data() on the pages alone, so a canary can hand it
   a page of its own (o.pages) and read what it catches */
export const LINE = 170;
export async function pages(H, T, words, o){ o = o || {}; const out = [], hb = 'src/view/handbook.js', S = await imp('src/view/sheets.js'), list = o.pages || H.HANDBOOK, ids = new Set();
  words = words || ((where, v, key) => { if (/\btap a building\b/i.test(v) || COUNTS.test(v) || /\.\.\.|…/.test(v)) out.push(F('error', 'how', `${key} breaks the handbook's wording rules.`, where)); });
  if (!list.length || list[0].id !== 'play') out.push(F('error', 'handbook', 'The handbook does not start with "How Ironquill plays".', hb));
  if (!o.pages && list.findIndex(p => p.qa) !== 1) out.push(F('error', 'handbook', 'Common questions is not the second page of the contents.', hb));
  // the contents by need (iq-m5-334p): every page but Common questions in exactly one group, every group short and naming
  // only real pages, so any page is two taps from the contents
  if (!o.pages && H.HB_GROUPS){ const seen = new Map();
    for (const G of H.HB_GROUPS){ if (!G.pages.length || G.pages.length > 16) out.push(F('error', 'handbook', `The handbook's group ${G.name} holds ${G.pages.length} pages (one to sixteen: short).`, hb));
      for (const id of G.pages){ if (!H.pageById(id)) out.push(F('error', 'handbook', `The handbook's group ${G.name} names a page "${id}" that does not exist.`, hb));
        if (seen.has(id)) out.push(F('error', 'handbook', `The page "${id}" stands in two of the handbook's groups (${seen.get(id)}, ${G.name}).`, hb)); seen.set(id, G.name); } }
    for (const p of list) if (!p.qa && !seen.has(p.id)) out.push(F('error', 'handbook', `The page "${p.title}" stands in none of the handbook's groups: the contents cannot reach it.`, hb, 'Add its id to a group in HB_GROUPS (src/view/handbook.js).')); }
  for (const g of H.GO_SHEETS) if (!S.SHEETS[g]) out.push(F('error', 'handbook', `GO THERE may open "${g}", which is not in the table of sheets.`, hb));
  for (const g of H.GO_TABS) if (!S.TABS.includes(g)) out.push(F('error', 'handbook', `GO THERE may open the tab "${g}", which the tab bar lacks.`, hb));
  const text = (label, p, v, end) => { const s = String(v || '').trim();
    if (!s){ out.push(F('error', 'handbook', `The page "${p.title}" is missing its part ${label}.`, hb)); return; }
    if (s.length > LINE) out.push(F('error', 'handbook', `The page "${p.title}": ${label} is ${s.length} letters (at most ${LINE}: short).`, hb));
    if (end !== false && !/[.!?"]$/.test(s)) out.push(F('warn', 'handbook', `The page "${p.title}": ${label} does not end its sentence.`, hb));
    words(hb, s, `The page "${p.title}" (${label})`); };
  for (const p of list){
    if (ids.has(p.id)) out.push(F('error', 'handbook', `Two handbook pages share the id "${p.id}".`, hb)); ids.add(p.id);
    if (!p.title) out.push(F('error', 'handbook', `The page "${p.id}" has no title.`, hb));
    text('WHAT IT IS', p, p.what); text('WHERE', p, p.where);
    if (p.qa){ if (p.qa.length < 8) out.push(F('error', 'handbook', `"${p.title}" answers only ${p.qa.length} questions.`, hb));
      for (const [q, a, id] of p.qa){ text('a question', p, q); text('an answer', p, a);
        if (!H.pageById(id)) out.push(F('error', 'handbook', `"${p.title}": the question "${q}" leads to a page "${id}" that does not exist.`, hb)); }
      continue; }
    const K = Array.isArray(p.keys) ? p.keys : [];
    if (!K.length || K.length > H.MAX_KEYS) out.push(F('error', 'handbook', `The page "${p.title}" has ${K.length} key points (one to ${H.MAX_KEYS}).`, hb));
    for (const k of K){ const [key, line] = Array.isArray(k) ? k : [null, k]; text('a key point', p, line);
      if (!key) out.push(F('error', 'handbook', `The page "${p.title}": the key point "${String(line).slice(0, 60)}" leads to no tip or page.`, hb));
      else if (key[0] === '>' ? !H.pageById(key.slice(1)) : !T.tipOf(key)) out.push(F('error', 'handbook', `The page "${p.title}": the key point "${String(line).slice(0, 60)}" names "${key}", which is no tip or page.`, hb)); }
    if (p.go){ const G = H.goOf(p); if (!G || (G.k && !S.SHEETS[G.k]) || (G.tab && !G.k && !S.TABS.includes(G.tab))) out.push(F('error', 'handbook', `The page "${p.title}": GO THERE opens "${p.go}", which is no sheet or tab it can open.`, hb)); } }
  return out; }

/* How a curio is found, on its page (the user, 17 Nov: "could not find how to get curios in the handbook"): every curio set
   named on the page "Curios and the cabinet", every file in the sim that finds a curio mapped to a way of finding one and
   that way told there (a new caller of findCurio fails until its way is on the page and below), the page pointed to from
   "How Ironquill plays", and every curio's tip saying how it is found and leading to the page */
export const CURIO_WAYS = {'src/sim/life.js': [/trades/i, /Harvest Home/, /legend/i], 'src/sim/gullrock.js': [/Gull Rock/], 'src/sim/beasts.js': [/great beast/i],
  'src/sim/guild.js': [/Rift/], 'src/sim/rifts.js': [/Rift/], 'src/sim/pursuits1.js': [/prize/i], 'src/sim/pursuits2.js': [/prize/i], 'src/sim/pastimes.js': [/prize/i], 'src/sim/wayfare.js': [/prize/i],
  'src/sim/sights.js': [/sight/i], 'src/sim/hamlets.js': [/prize/i]};
const SET_WORD = {wanderers: /wanderers/i, beasts: /great beasts/i, rifts: /Rifts/, legends: /legends/i, prizes: /prizes/i, sights: /sight/i, doors: /old seat/i};
export async function curioWays(o){ o = o || {}; const out = [], H = await imp('src/view/handbook.js'), C = await imp('src/sim/curios.js'), T = await imp('src/view/tips.js'), hb = 'src/view/handbook.js';
  const P = o.page || H.HANDBOOK.find(p => p.id === 'curios'), text = P ? ['what', 'you', 'guild', 'finish', 'where'].map(k => P[k] || '').join(' ') : '';
  if (!P){ out.push(F('error', 'handbook', 'No page "Curios and the cabinet".', hb)); return out; }
  for (const [k, S] of Object.entries(C.SETS)){ const re = SET_WORD[k] || (S.region ? /region/i : new RegExp(k, 'i')); if (!re.test(text)) out.push(F('error', 'handbook', `The curio set "${S.name}" is not named on the page "${P.title}": how is it found?`, hb)); }
  const files = o.files || fs.readdirSync(path.join(ROOT, 'src/sim')).filter(f => f.endsWith('.js') && f !== 'curios.js').map(f => 'src/sim/' + f)
    .filter(f => /\bfindCurio(Id)?\(/.test(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/^import .*$/gm, '')));
  for (const f of files){ const W = CURIO_WAYS[f]; if (!W){ out.push(F('error', 'handbook', `${f} finds curios, a way the page "${P.title}" does not tell (add it to the page and to CURIO_WAYS in tools/police/handbook.mjs).`, hb)); continue; }
    for (const re of W) if (!re.test(text)) out.push(F('error', 'handbook', `The page "${P.title}" does not tell how ${f} finds curios (${re}).`, hb)); }
  const play = (o.play || H.HANDBOOK.find(p => p.id === 'play')) || {}; if (!/curio/i.test(Object.values(play).join(' '))) out.push(F('error', 'handbook', 'The page "How Ironquill plays" does not point to curios.', hb));
  let bad = 0; for (const c of (Array.isArray(C.CURIOS) ? C.CURIOS : Object.entries(C.CURIOS).map(([id, v]) => Object.assign({id}, v)))){ const t = T.tipOf('curio:' + c.id); if (!t || !t.how || !t.page) bad++; }
  if (bad) out.push(F('error', 'how', `${bad} curios' tips do not say how they are found or lead to no handbook page.`, 'src/view/placetips.js'));
  if (!out.length) out.push(F('info', 'handbook', `Every way a curio is found (${files.length} places in the sim) and every curio set is told on the page "${P.title}"; every curio's tip says how.`, hb));
  return out; }
export async function curioCanary(){ const H = await imp('src/view/handbook.js'), P = Object.assign({}, H.HANDBOOK.find(p => p.id === 'curios')), bare = Object.assign({}, P, {what: 'Keepsakes.', guild: '', finish: '', you: ''});
  const a = (await curioWays({page: bare})).some(f => f.sev === 'error'), b = (await curioWays({files: ['src/sim/madeup.js']})).some(f => /madeup/.test(f.text)), c = !(await curioWays()).some(f => f.sev === 'error');
  return a && b && c; }

/* Rare skills, tomes and deeds on their page (iq-m5-312; the user, 17 Nov, "all as recommended"): the page "Rare skills,
   tomes and deeds" tells the real numbers from the code (a tome's odds and grade, sim/skills.js TOME_ODDS; the mastery
   levels, the legendary level and the ascended level read from RARE), every kind of deed a legendary skill asks for
   (DEED_WORD's kinds, the relics and those past Grade VIII among them), the rite, and where to look (TOMES AND DEEDS);
   the page on Skills points to it; every rare skill's tip, the tiers' and the book's own tips have a HOW and lead to it */
const DEED_RE = {named: /named monster/i, deathmark: /Deathmark/, bestiary: /Bestiary/, relic: /relic/i, mythic: /mythic/i, elder: /elder beast/i, rifthard: /hardest Rift|hardest kind of (Hollow )?Rift/i};
export async function rareWays(o){ o = o || {}; const out = [], H = await imp('src/view/handbook.js'), S = await imp('src/sim/skills.js'), T = await imp('src/view/tips.js'), hb = 'src/view/handbook.js', at = 'src/view/tips.js';
  const P = o.page || H.HANDBOOK.find(p => p.id === 'rareskills'); if (!P){ out.push(F('error', 'handbook', 'No page "Rare skills, tomes and deeds".', hb)); return out; }
  const text = ['what', 'you', 'guild', 'finish', 'where'].map(k => P[k] || '').join(' '), R = Object.values(S.RARE).flatMap(c => Object.values(c));
  const pc = v => Math.round(v*100) + '%', ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  const need = [[pc(S.TOME_ODDS.base), 'a tome\'s odds'], [pc(S.TOME_ODDS.base + S.TOME_ODDS.champion), 'a tome\'s odds when a champion falls'], ['Grade ' + ROM[S.TOME_ODDS.grade], 'the grade tomes come from'],
    ...[...new Set(R.filter(r => r[1] === 'M').map(r => r[2]))].map(lv => [String(lv), `the mastery level ${lv}`]), ...[...new Set(R.filter(r => r[1] === 'L').map(r => r[2]))].map(lv => ['level ' + lv, 'the legendary level']),
    ...[...new Set(R.filter(r => r[1] === 'A').map(r => r[2]))].map(lv => ['level ' + lv, 'the ascended level']), ['rank ' + S.MAX_RANK, 'the top rank a tome raises a skill to'], ['Ashgate', 'the rite'], ['TOMES AND DEEDS', 'where to look']];
  for (const [w, what] of need) if (!text.includes(w)) out.push(F('error', 'handbook', `The page "${P.title}" does not tell ${what} (${w}), as the code has it.`, hb));
  const kinds = new Set(R.filter(r => r[1] === 'L').map(r => String((r[7] || {}).deed || '').replace(/^relic:.*/, 'relic')));
  for (const k of kinds){ const re = DEED_RE[k]; if (!re) out.push(F('error', 'handbook', `A legendary skill asks for a deed "${k}" the page "${P.title}" knows nothing of (add it to the page and to DEED_RE in tools/police/handbook.mjs).`, hb)); else if (!re.test(text)) out.push(F('error', 'handbook', `The page "${P.title}" does not tell the deed "${k}" a legendary skill asks for.`, hb)); }
  const sk = o.skills || H.HANDBOOK.find(p => p.id === 'skills'); if (!sk || !Object.values(sk).join(' ').includes(P.title)) out.push(F('error', 'handbook', `The page on Skills does not point to "${P.title}".`, hb));
  let bad = 0; const keys = o.keys || [...Object.entries(S.RARE).flatMap(([, c]) => Object.keys(c).map(id => 'skill:' + id)), ...Object.keys(S.TIER_WORD).map(k => 'skilltier:' + k), 'rareSkills', 'tomeBook', 'tomeShelf', 'tomeRead', 'rareDeeds', 'rareDeedHint', 'rareRite'];
  for (const k of keys){ const t = T.tipOf(k); if (!t || !t.how){ bad++; out.push(F('error', 'how', `The tip "${k}" says nothing of how its rare skill is come by (no HOW).`, at)); } else if (t.page !== P.id){ bad++; out.push(F('error', 'how', `The tip "${k}" does not lead to the page "${P.title}".`, at)); } }
  if (!out.length) out.push(F('info', 'handbook', `The page "${P.title}" tells a tome's odds and grade, the levels, every deed and the rite as the code has them; ${keys.length} rare skills' and the book's tips have a HOW and lead to it.`, hb));
  return out; }
