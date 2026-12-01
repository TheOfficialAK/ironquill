// Small agreed follow-ups (iq-m5-192) held by checks:
//   data    the Long Hunt's frost elk drawn and wired (look, sprite, scene foe, name, trophy head, crown); the giant's
//           measure for the Frost Giants' Howe (every kind a known sprite, the giants' own size, the doors with it);
//           WATCH AGAIN wired (its row in the table of sheets, the feed's plate, its tip with a HOW and a page, the list
//           newest first, a lent hero still at it flagged); the keeper's spot (across the furniture, at its end where
//           it stands against a wall, beside the hero only when neither is free); the rules ledger's gaps that were held
//           by eye: unlearned book, tome and deed skills hidden on the hero page (every calling and path), the
//           Company's rows never split over pages (the pager's keep groups, the roster and the Company's sheet)
//   world   the Howe's floors as built: a giant's furniture never wider than two cells, the doors' height in reach
//   sim     the squads' own quests never raise (or lower) a town's standing, won or lost, of every kind
//   static  the ground's stand-in while a chunk bakes: a plain tone a floor, never the alternating tiles
import { F, read } from './lib.mjs';
import path from 'path';
import { ROOT } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', 'follow-ups', t, w)), warn = (t, w) => out.push(F('warn', 'follow-ups', t, w));
  const MO = await imp('src/sim/monsters.js'), PS = await imp('src/sim/placescenes.js'), META = (await imp('src/gfx/atlas-meta.js')).META;
  // the elk
  { const runSrc = read('src/sim/run.js'), rig = await imp('src/view/rigdata.js'), TA = read('src/view/trophyart.js');
    if (!META.mq_beast_elk) err('The frost elk has no sprite in the atlas (tools/art/follow194.py).', 'src/gfx/atlas-meta.js');
    if (!PS.PS_TUNE.hunt.beasts.includes('elk')) err('The Long Hunt does not bring the frost elk to bay.', 'src/sim/placescenes.js PS_TUNE.hunt');
    if (!PS.BEAST_NAME.elk || !/elk/.test(PS.BEAST_NAME.elk)) err('The frost elk has no name in the hunt.', 'src/sim/placescenes.js BEAST_NAME');
    if (PS.BEAST_LOOK.elk !== 'hunt:elk' || !/'hunt:elk': \(\) =>/.test(TA)) err('The frost elk has no head for the trophies.', 'src/view/trophyart.js');
    if (!/\belk: \{mon: \{fam: 'beast', look: 'elk'/.test(runSrc)) err('The frost elk is not a scene foe of its own look.', 'src/sim/run.js SCENE_FOE');
    if (!/elk: +\{body: 'quad', look: 'elk', sprite: 'mq_beast_elk'\}/.test(read('src/sim/monsters.js'))) err('The monster builder has no elk look.', 'src/sim/monsters.js B');
    if (!rig.CROWN_AT.mq_beast_elk) warn('The frost elk has no crown spot (a champion\'s crown would sit wrong).', 'src/view/rigdata.js CROWN_AT');
    for (const k of PS.PS_TUNE.hunt.beasts) if (PS.PS_TUNE.hunt.beastK[k] == null) err(`The hunt's beast ${k} has no strength.`, 'src/sim/placescenes.js beastK');
    if (!PS.BEAST_NAME.tusker || !PS.PS_TUNE.hunt.beastK.tusker) err('A hunt saved under the old tusker has lost its name or strength.', 'src/sim/placescenes.js'); }
  // the giant's measure
  { const RU = await imp('src/world/rules.js'), GS = RU.GIANT_SCALE, giant = MO.B ? MO.B.giant : null, src = read('src/sim/monsters.js'), big = +(src.match(/giant: +\{body: 'biped', look: 'giant'[^}]*big: ([\d.]+)/) || [])[1];
    if (!GS) err('No measure for a giant\'s place.', 'src/world/rules.js GIANT_SCALE');
    else { if (big && Math.abs(GS.k - big) > .01) err(`A giant's furniture is drawn at ${GS.k}, the giants at ${big}: they should match.`, 'src/world/rules.js GIANT_SCALE');
      if (GS.doors < GS.k - .01) err('A giant\'s doors are lower than its furniture is big.', 'src/world/rules.js GIANT_SCALE');
      const CA = await imp('src/world/catalogue.js'); for (const k of GS.kinds){ const sn = CA.spriteOf ? CA.spriteOf(k) : k; if (!META[k] && !META[sn]) err(`The giant's furniture "${k}" is no sprite the atlas has.`, 'src/world/rules.js GIANT_SCALE'); }
      const SET = await imp('src/sim/settings.js'); for (const s of GS.sets) if (!SET.SETTINGS[s]) err(`The giant's measure names a setting "${s}" that does not exist.`, 'src/world/rules.js'); if (SET.SITE_SET.howe.set !== 'giant' || !GS.sets.includes(SET.SITE_SET.howe.set)) err('The Frost Giants\' Howe is not a giant\'s place.', 'src/sim/settings.js SITE_SET');
      const W = read('src/view/world.js'); if (!/giantK\(run, p\.type\)/.test(W) || !/giantOf\(run\)/.test(W)) err('The dungeon\'s view does not draw a giant\'s furniture or doors at its size.', 'src/view/world.js'); } }
  // WATCH AGAIN
  { const SH = await imp('src/view/sheets.js'), BY = await imp('src/sim/beyond.js'), TP = await imp('src/view/tips.js'), hud = read('src/view/hud.js'), sw = read('sw.js');
    if (!SH.SHEETS.beyond || !SH.SHEETS.beyond.from.includes('feed')) err('WATCH AGAIN has no row in the table of sheets, opened from the realm feed.', 'src/view/sheets.js');
    if (!/m\.k === 'beyond'/.test(hud) || !/feedWatchRow\(/.test(hud)) err('WATCH AGAIN is not drawn, or the feed has no way to it.', 'src/view/hud.js');
    if (!sw.includes("'src/view/beyondsheet.js'")) err('The WATCH AGAIN sheet is not in the offline shell.', 'sw.js SHELL');
    const t = TP.tipOf('watchAgain'); if (!t || !t.how || !t.page) err('WATCH AGAIN\'s tip has no HOW or page.', 'src/view/tips.js');
    const g = {clock: 100*3600, realm: {seed: 1, loans: []}, heroes: {}}; for (let i = 0; i < 9; i++) BY.noteBeyond(g, {kind: i % 2 ? 'squad' : 'cultraid', seed: i, party: [], won: !!(i % 3), sub: 'x' + i});
    g.realm.loans = [{beyond: 9, phase: 'job'}]; const L = BY.watchList(g);
    if (!L.length || L.length > BY.WATCH_LIST.show) err(`WATCH AGAIN lists ${L.length} (the last ${BY.WATCH_LIST.show} wanted).`, 'src/sim/beyond.js watchList');
    else { if (L[0].e.id !== 9) err('WATCH AGAIN is not newest first.', 'src/sim/beyond.js watchList'); if (!L[0].still) err('A lent hero still at the job is offered to watch before it has ended.', 'src/sim/beyond.js watchList'); } }
  // the keeper's spot
  { const PF = await imp('src/view/perform.js'), DG = await imp('src/sim/dungeon.js'), T = DG.T;
    const room = (blocks) => { const W = 9, H = 9, tiles = new Uint8Array(W*H), block = new Uint8Array(W*H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) tiles[y*W + x] = T.FLOOR; for (const [x, y] of blocks) block[y*W + x] = 1; return {W, H, tiles, block}; };
    const cases = [['a counter in the middle of the room', room([[4, 4]]), {x: 4.5, y: 5.5}, {x: 4.5, y: 4.5}, 'across'],
      ['a counter against the back wall', room([[4, 1]]), {x: 4.5, y: 2.5}, {x: 4.5, y: 1.5}, 'end'],
      ['a long counter against the back wall', room([[3, 1], [4, 1], [5, 1]]), {x: 4.5, y: 2.5}, {x: 4.5, y: 1.5}, 'end'],
      ['a counter against the side wall', room([[1, 4]]), {x: 2.5, y: 4.5}, {x: 1.5, y: 4.5}, 'end']];
    for (const [what, d, w, f, want] of cases){ const at = PF.keeperSpot(d, w, f); if (!at){ err(`The keeper finds no spot at ${what}.`, 'src/view/perform.js keeperSpot'); continue; }
      if (at.how !== want) err(`At ${what} the keeper stands ${at.how === 'beside' ? 'beside the hero' : at.how}, not ${want === 'end' ? 'at the counter\'s end' : 'across it'}.`, 'src/view/perform.js keeperSpot');
      const i = Math.floor(at[1])*d.W + Math.floor(at[0]); if (d.tiles[i] !== T.FLOOR || d.block[i]) err(`At ${what} the keeper stands in a wall or the furniture.`, 'src/view/perform.js keeperSpot'); } }
  // unlearned book, tome and deed skills stay hidden on the hero page (every calling, with and without a path)
  { const SK = await imp('src/sim/skills.js'), SU = await imp('src/sim/subclasses.js'); let n = 0;
    if (!/shownSkills\(hh, G\)/.test(read('src/view/hud.js'))) err('The hero page does not list skills through shownSkills.', 'src/view/hud.js skillBlocks');
    for (const cls of Object.keys(SK.SKILLS)) for (const sub of [null, ...(SU.SUBS_OF[cls] || [])]) for (const lv of [1, 40, 100]){
      const hh = {cls, lv, sub, books: {}, lessons: {}}, shown = SK.shownSkills(hh, {}), K = SK.known(hh, {}); n++;
      for (const S of shown) if (!K[S.id] && !(S.lv && !S.tier)) err(`A ${cls} at level ${lv} sees ${S.name}, a skill from a book, tome or deed not yet learned.`, 'src/sim/skills.js shownSkills');
      for (const id of Object.keys(SK.RARE[cls] || {})) if (!K[id] && shown.some(S => S.id === id)) err(`A ${cls} sees the rare ${id} before learning it.`, 'src/sim/skills.js shownSkills'); }
    // learned: seen
    { const cls = Object.keys(SK.RARE).find(c => Object.keys(SK.RARE[c] || {}).length); if (cls){ const id = Object.keys(SK.RARE[cls])[0], hh = {cls, lv: 40, books: {[id]: 1}, rare: {[id]: 1}, lessons: {}};
      if (SK.known(hh, {})[id] && !SK.shownSkills(hh, {}).some(S => S.id === id)) err(`A ${cls} who learned ${id} does not see it.`, 'src/sim/skills.js shownSkills'); } }
    out.push(F('info', 'follow-ups', `Unlearned skills hidden: ${n} heroes read (every calling and path, levels 1, 40, 100).`, 'src/sim/skills.js')); }
  // the Company's rows never split over pages
  { const UE = await imp('src/view/uiengine.js'), hud = read('src/view/hud.js'); let tried = 0;
    if (!/pageSplit\(blocks, room\)/.test(hud)) err('The pager does not page by pageSplit (keep groups).', 'src/view/hud.js pagedBlocks');
    if ((hud.match(/\.keep = 'company'/g) || []).length < 2) err('The roster or the Company\'s sheet does not keep the Company\'s rows together.', 'src/view/hud.js');
    for (let s = 1; s <= 400; s++){ const r = x => { const v = Math.sin(s*97.13 + x*13.7)*10000; return v - Math.floor(v); }, room = 120 + Math.floor(r(1)*200), blocks = [];
      const pre = Math.floor(r(2)*8); for (let i = 0; i < pre; i++) blocks.push({h: 12 + Math.floor(r(3 + i)*40)});
      const co = 4 + Math.floor(r(20)*3); for (let i = 0; i < co; i++) blocks.push({h: 30, keep: 'company', i});
      const post = Math.floor(r(30)*10); for (let i = 0; i < post; i++) blocks.push({h: 12 + Math.floor(r(31 + i)*40)});
      const pages = UE.pageSplit(blocks, room); tried++; if (pages.flat().length !== blocks.length){ err('The pager lost or doubled a block.', 'src/view/uiengine.js pageSplit'); break; }
      const on = new Set(pages.map((P, k) => P.some(b => b.keep === 'company') ? k : -1).filter(k => k >= 0)); if (on.size > 1 && co*30 <= room){ err(`The Company's rows were split over pages (room ${room}, ${pre} blocks before).`, 'src/view/uiengine.js pageSplit'); break; }
      for (const P of pages){ const hh = P.reduce((a, b) => a + b.h, 0); if (hh > room && P.length > 1 && !P.every(b => b.keep === 'company')){ err('A page holds more than its room.', 'src/view/uiengine.js pageSplit'); break; } } }
    out.push(F('info', 'follow-ups', `The Company's rows on one page: ${tried} sheets paged.`, 'src/view/uiengine.js')); }
  return out; }

/* the Howe's floors as built: a giant's furniture at its size never wider than two cells; nothing of it in a doorway */
export async function world(){
  const out = [], RO = await imp('tools/realopts.mjs'), RE = await imp('src/sim/realm.js'), DG = await imp('src/sim/dungeon.js'), RU = await imp('src/world/rules.js'), META = (await imp('src/gfx/atlas-meta.js')).META, CA = await imp('src/world/catalogue.js');
  const GS = RU.GIANT_SCALE, K = new Set(GS.kinds); let pieces = 0, wide = 0, floors = 0;
  for (const id of ['howe', 'giantsbarrow']){ const site = RE.SITES.find(s => s.id === id); if (!site){ out.push(F('error', 'follow-ups', `No site ${id}.`, 'src/sim/world.js')); continue; }
    for (const seed of [101, 202, 303]){ const o = RO.realOpts(site, seed, 1);
      for (let f = 1; f <= 2; f++){ const d = DG.generateFloor(seed, f, Object.assign({}, o, {sprawl: true})); floors++;
        for (const p of d.props){ if (!K.has(p.type)) continue; const sn = META[p.type] ? p.type : CA.spriteOf(p.type), m = META[sn]; if (!m) continue; pieces++;
          if (m[2]*GS.k > 64 + 1){ wide++; (out.wideKinds = out.wideKinds || new Set()).add(p.type); } } } } }
  if (wide) out.push(F('warn', 'follow-ups', `${wide} of ${pieces} pieces of a giant's furniture are drawn wider than two cells (${[...(out.wideKinds || [])].join(', ')}).`, 'src/world/rules.js GIANT_SCALE'));
  if (!pieces) out.push(F('error', 'follow-ups', 'No giant\'s furniture was found on the giants\' floors.', 'src/sim/dungeon.js'));
  out.push(F('info', 'follow-ups', `A giant's places: ${floors} floors, ${pieces} pieces at ${GS.k} times a person's.`, 'src/world/rules.js GIANT_SCALE'));
  return out; }

/* the squads' own quests never raise a town's standing (the user, 3 Nov), nor lower it: every kind, won and lost */
export async function sim(){
  const out = [], G = await imp('src/sim/guild.js'), SQQ = await imp('src/sim/squadquests.js'), W = await imp('src/sim/world.js');
  const g = G.newGuild(), names = Object.keys(g.heroes).slice(0, 3), towns = W.PLACES.slice(0, 12).map(p => p.id);
  g.life = g.life || {}; g.life.places = g.life.places || {}; for (const t of towns) g.life.places[t] = Object.assign({regard: 10}, g.life.places[t] || {});
  const before = JSON.stringify(g.life.places), feed = []; let n = 0;
  for (const kind of Object.keys(SQQ.SQQ_KINDS)) for (const won of [true, false]) for (let k = 0; k < 6; k++){
    const Q = {kind, title: 'a quest', from: towns[k % towns.length], to: towns[(k + 3) % towns.length], site: 'thornfield', purse: 120, lv: 10}, q = {id: 'sq' + k, name: 'The Grey Pennants', members: names};
    SQQ.settleQuest(g, q, {sq: Q, party: names, start: k*977}, won); n++; }
  if (JSON.stringify(g.life.places) !== before) out.push(F('error', 'follow-ups', 'A squad\'s own quest changed a town\'s standing.', 'src/sim/squadquests.js settleQuest', 'Squads\' own quests never raise a town\'s standing (3 Nov).'));
  out.push(F('info', 'follow-ups', `Squads' quests and standing: ${n} quests settled, every town's regard as it was.`, 'src/sim/squadquests.js'));
  return out; }

/* the ground's stand-in while a chunk bakes */
export async function stat(){
  const out = [], W = read('src/view/world.js'), a = W.indexOf('const plainFloor = '), b = W.indexOf('const paintFloor = ', a), m = a >= 0 && b > a ? [W.slice(a, b)] : null;
  if (!/if \(GROUND\.on && !G\)\{ (this\.pending = true; )?plainFloor\(/.test(W)) out.push(F('error', 'follow-ups', 'A ground chunk still baking is drawn some other way than its plain tone.', 'src/view/world.js', 'The checkerboard came back: draw plainFloor while the chunk bakes.'));
  if (!m || /% 4/.test(m[0])) out.push(F('error', 'follow-ups', 'The ground\'s stand-in uses the alternating tiles (a checkerboard).', 'src/view/world.js plainFloor'));
  return out; }
