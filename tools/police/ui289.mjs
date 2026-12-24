// The user's points of 14 Nov (iq-m5-289): the quest book easy to find, the dungeon card's master read whole, every watched
// scene at the game's own pace, a squad's contract no longer offered to watch, a carry-out that looks like one, and the hero
// page's INSTINCTS.
//   data    the quest book one tap from the Company's card everywhere (the map, its town, its camps, the dungeon), the
//           Guild screen's QUESTS tile and HEROES; within two taps of the tab bar (often); its words say where
//   data    the dungeon card's master: for every site's master and the longest names, at every card width, a name that fits
//           its line is never broken, "waits" never left alone
//   static  a watched scene keeps the game's pace (main.js campPace gives way while a scene is watched); tools: (with PORT)
//           tools/watchpace289.cjs measures it in the browser with the Company camped
//   data    a squad's contract is no longer offered to watch (the WATCH chip, WATCH AGAIN, a followed squad's card)
//   sim     a carry-out: rescues by bearers, a rival or a squad, parties of three to six, and the lost fights of a lent hero
//           and a town's watch: once they set off every one of the fallen is borne (a litter between two bearers or over
//           a shoulder), kept with whoever bears them, the bearers slowed, nobody left lying; the road's own scenes never
//   data    INSTINCTS on the hero page with its tip (always used, never chosen; skills learned, four carried)
// Run on its own: [PORT=<port>] node tools/police/ui289.mjs
import { execSync } from 'child_process';
import { ROOT, F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function quests(){
  const out = [], SH = await imp('src/view/sheets.js'), hud = read('src/view/hud.js'), TP = await imp('src/view/tips.js'), R = SH.reach();
  const Q = SH.SHEETS.quests; if (!Q || !Q.often) out.push(F('error', 'ui', 'The quest book is not marked as used often.', 'src/view/sheets.js'));
  for (const f of ['realm', 'town', 'run', 'camp', 'bivouac', 'roster', 'guild']) if (!Q || !(Q.from.includes(f) || (f === 'guild' && Q.from.includes('guildgroup')))) out.push(F('error', 'ui', `The quest book is not opened from ${f}.`, 'src/view/sheets.js SHEETS.quests'));
  if (R.quests == null || R.quests > 2) out.push(F('error', 'ui', `The quest book is ${R.quests} taps from the tab bar (two at most).`, 'src/view/sheets.js'));
  const tile = SH.GUILD_TILES.find(t => t[0] === 'quests'); if (!tile || tile[1] !== 'QUESTS') out.push(F('error', 'ui', 'The Guild screen has no QUESTS tile.', 'src/view/sheets.js GUILD_TILES'));
  const ways = [[/chip\(this, g, 4, qy, 'QUESTS', \(\) => this\.open\(\{k: 'quests'\}\)\)/, 'under the dungeon\'s card'], [/questsPlate\(g, navY, 'bivouac'\)/, 'at the Company\'s camp by the road'], [/questsPlate\(g, navY, 'camp'\)/, 'at the forward camp'],
    [/chips\.push\(\['QUESTS', \(\) => this\.open\(\{k: 'quests', back: 'town'\}\)\]/, 'on the Company\'s card in its town'], [/\['QUESTS', \(\) => this\.open\(\{k: 'quests', back: 'realm'\}\), 'quests'\]/, 'on the Company\'s card on the map'], [/'QUESTS', \(\) => this\.open\(\{k: 'quests', prev: m\}\)/, 'on HEROES']];
  for (const [re, where] of ways) if (!re.test(hud)) out.push(F('error', 'ui', `QUESTS is gone from ${where}.`, 'src/view/hud.js'));
  const t = TP.tipOf('quests'); if (!t || !/Guild screen/.test(t.how || '') || !/HEROES/.test(t.how || '') || !/dungeon/.test(t.how || '')) out.push(F('error', 'language', 'The quest book\'s tip does not say where it opens from.', 'src/view/tips.js HOW.quests'));
  if (!out.length) out.push(F('info', 'ui', `The quest book is one tap from the Company's card everywhere, the Guild screen and HEROES (${R.quests} taps from the tab bar).`, 'src/view/sheets.js'));
  return out; }

export async function master(){
  const out = [], ML = await imp('src/view/masterline.js'), FT = await imp('src/gfx/font.js'), RL = await imp('src/sim/realm.js'), MO = await imp('src/sim/monsters.js');
  const names = new Set(['Ashzul the Bone Lord', 'Ashzul the Old Bear of the Barrows', 'Vharzul the Unburied, Lord of the Ninth Ossuary Pit', 'Gorm']);
  for (const s of RL.SITES){ try { const b = MO.bossSpec(s); if (b && b.name) names.add(b.name); } catch (e) {} }
  let n = 0; for (const name of names) for (const w of [130, 144, 152, 160]) for (const lv of [3, 13, 88]){ n++;
    const L = ML.masterLines(lv, name, w);
    if (L.some(l => FT.textWidth(l) > w)) out.push(F('error', 'ui', `The dungeon card's line runs past its room: ${L.join(' / ')} (${w} px).`, 'src/view/masterline.js'));
    if (FT.textWidth(name) <= w && !L.some(l => l.includes(name))) out.push(F('error', 'ui', `The master's name is broken over two lines though it fits: ${L.join(' / ')} (${w} px).`, 'src/view/masterline.js'));
    if (L[L.length - 1] === 'waits') out.push(F('error', 'ui', `"waits" is left alone on the dungeon card: ${L.join(' / ')} (${w} px).`, 'src/view/masterline.js')); }
  // the canary: the old line, wrapped as before, breaks "Ashzul the Bone Lord" on a 160 px card
  { const old = FT.wrap('Lv 13  ·  Ashzul the Bone Lord waits', 144); if (old.some(l => l.includes('Ashzul the Bone Lord'))) out.push(F('warn', 'policing', 'The master-name check\'s known-bad case no longer breaks the name (the canary has gone quiet).', 'tools/police/ui289.mjs')); }
  if (!/masterLines\(run\.level, run\.bossName/.test(read('src/view/hud.js'))) out.push(F('error', 'ui', 'The dungeon card no longer lays out the master\'s line by masterLines.', 'src/view/hud.js'));
  if (!/name broken over two lines/.test(read('tools/uiaudit.cjs'))) out.push(F('error', 'policing', 'The UI audit no longer fails a kept name broken over two lines.', 'tools/uiaudit.cjs'));
  if (!out.length) out.push(F('info', 'ui', `The dungeon card reads its master whole: ${names.size} names at four widths (${n} cases).`, 'src/view/masterline.js'));
  return out; }

export async function pace(){
  const out = [], m = read('src/main.js'), body = (m.match(/function campPace\(\)\{[\s\S]*?\n  if \(watchingScene\(\)[^\n]*/) || m.match(/function campPace\(\)\{[^\n]*/) || [''])[0];      /* (iq-m5-356: the camp by the road, watched, is checked first, the user: "even now the camps should be fast"; a scene still gives way) */
  if (!/watchingScene\(\)/.test(body)) out.push(F('error', 'logic', 'The camp\'s pace (four times faster) runs while a scene is watched: a watched scene plays sped up.', 'src/main.js campPace', 'Give way to the game\'s pace while a scene is watched (watchingScene).'));
  if (!/const watchingScene = \(\) => !!forcedScene/.test(m)) out.push(F('error', 'logic', 'A happening beyond the dungeon watched no longer counts as a scene being watched.', 'src/main.js watchingScene'));
  if (!/raidAgain\.t \+= dt \* \(speed \|\| 0\) \* PACE \* fightK\(FIGHT\);/.test(m)) out.push(F('error', 'logic', 'A raid watched again no longer plays at the game\'s pace (real time by the speed and PACE).', 'src/main.js raidView'));
  if (!/acc \+= dt \* speed \* PACE \* campPace\(\)/.test(m)) out.push(F('error', 'logic', 'The contract\'s clock no longer runs at campPace, as the realm\'s does.', 'src/main.js frame'));
  { const P = await imp('src/view/fightpace.js'), S = P.newPace(), run = (on, s) => { let lo = 1, hi = 0, jerk = 0, was = P.fightK(S); for (let t = 0; t < s; t += 1/30){ P.paceTick(S, on, 1/30); const k = P.fightK(S); jerk = Math.max(jerk, Math.abs(k - was)); was = k; lo = Math.min(lo, k); hi = Math.max(hi, k); } return {k: was, lo, hi, jerk}; };      /* (a fight on screen eased to its natural pace, held between foes, eased back) */
    const a = run(true, 1), b = run(false, 2), c = run(true, 1), d = run(false, 4), bad = [];
    if (Math.abs(a.k*1.5 - 1.15) > .01) bad.push('a fight does not reach its natural pace within a second'); if (b.hi > .77 || c.hi > .77) bad.push('two seconds between foes speed the clock up again'); if (d.k !== 1) bad.push('walking does not come back to the game\'s speed'); if (Math.max(a.jerk, d.jerk) > .06) bad.push('the pace jumps instead of easing');
    if (!/, f = fightK\(FIGHT\); return f < 1 \? Math\.min\(k, 1\)\*f : k;/.test(m)) bad.push('the clock no longer reads it (campPace)');
    for (const w of bad) out.push(F('error', 'logic', `A watched fight's pace: ${w}.`, 'src/view/fightpace.js')); }
  if (!out.length) out.push(F('info', 'logic', 'A watched scene keeps the game\'s pace: never the camp\'s four times.', 'src/main.js campPace'));
  return out; }
export async function paceTools(){
  const port = process.env.PORT; if (!port) return [F('info', 'logic', 'The watched scenes\' pace was not measured in the browser (serve the folder and set PORT to include it).', 'tools/watchpace289.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'logic', `No game server on port ${port}: the watched scenes' pace was not measured.`, 'tools/watchpace289.cjs')]; }
  let txt = ''; try { txt = execSync(`node tools/watchpace289.cjs ${port}`, {cwd: ROOT, encoding: 'utf8', timeout: 600000}); } catch (e){ txt = String(e.stdout || '') + String(e.stderr || ''); }
  if (/watched scenes keep the game's pace/.test(txt)) return [F('info', 'logic', `watched scenes: ${txt.trim().split('\n').filter(l => /^ok/.test(l)).length} kinds at the game's own pace with the Company camped`, 'tools/watchpace289.cjs')];
  const L = txt.trim().split('\n').filter(l => /^FAIL/.test(l)); return (L.length ? L : ['the measure did not finish']).slice(0, 8).map(l => F('error', 'logic', `watched scenes: ${l.replace(/^FAIL /, '')}`, 'tools/watchpace289.cjs')); }

export async function squads(){
  const out = [], BY = await imp('src/sim/beyond.js'), m = read('src/main.js'), hud = read('src/view/hud.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  for (const k of ['lend', 'finder']) if (BY.WATCHABLE[k] !== false) out.push(F('error', 'logic', `A ${k === 'lend' ? 'lent hero\'s day' : 'Party Finder run'} is offered to watch again (the same short fight in a wood; dropped by the user, 14 Nov).`, 'src/sim/beyond.js WATCHABLE'));
  if (BY.WATCHABLE.squad !== false) out.push(F('error', 'logic', 'A squad\'s contract is offered to watch again (a short walk at a dungeon\'s mouth).', 'src/sim/beyond.js WATCHABLE'));
  const g = {clock: 50*3600, realm: {seed: 1, loans: []}, heroes: {}}; BY.noteBeyond(g, {kind: 'cultraid', seed: 1, party: [], won: true, sub: 'a'}); BY.noteBeyond(g, {kind: 'squad', seed: 2, party: [], won: true, sub: 'b'});
  const now = BY.beyondNow(g, new Set()); if (!now || now.kind === 'squad') out.push(F('error', 'logic', 'The WATCH chip offers a squad\'s contract.', 'src/sim/beyond.js beyondNow'));
  if (BY.watchList(g).some(x => x.e.kind === 'squad')) out.push(F('error', 'logic', 'WATCH AGAIN lists a squad\'s contract.', 'src/sim/beyond.js watchList'));
  if (!/function watchBeyond\(e\)\{ if \(!e \|\| !watchable\(e\)\) return false;/.test(m)) out.push(F('error', 'logic', 'main.js would still play a squad\'s contract if asked.', 'src/main.js watchBeyond'));
  if (!/squadBeyond\(q\)\{ const G = this\.guild; if \(!WATCHABLE\.squad\) return null;/.test(hud)) out.push(F('error', 'ui', 'A followed squad\'s card still offers WATCH.', 'src/view/hud.js squadBeyond'));
  const words = [TP.tipOf('beyond'), TP.tipOf('watchAgain'), TP.tipOf('followSquad')].map(t => t ? [t.what, t.forWhat, t.how].join(' ') : '').join(' ') + ' ' + JSON.stringify((HB.HANDBOOK || []).filter(p => p.id === 'beyond' || p.id === 'squads'));
  if (/squad'?s? (fight|at a dungeon|fights its way)|WATCH plays a squad/i.test(words)) out.push(F('error', 'language', 'A tip or the handbook still promises a squad\'s fight to watch.', 'src/view/tips.js, src/view/handbook.js'));
  if (!out.length) out.push(F('info', 'logic', 'A squad\'s contract, a lent hero\'s day and a Party Finder run are told in the feed, no longer offered to watch (the user, 14 Nov); rescues and the Cult\'s raids are.', 'src/sim/beyond.js WATCHABLE'));
  return out; }

export async function carry(){
  const out = [], BS = await imp('src/view/beyondscene.js'), RN = await imp('src/sim/run.js'), SC = await imp('src/sim/scene.js');
  const CL = ['knight', 'cleric', 'ranger', 'mage', 'rogue', 'bard'], mk = n => CL.slice(0, n).map((c, i) => ({name: ['Ada', 'Bo', 'Cy', 'Di', 'Ed', 'Fy'][i], cls: c, lv: 12}));
  const cases = []; for (const n of [3, 4, 6]) for (const by of ['village', 'rival', 'squad']) cases.push({kind: 'rescue', won: true, by, byName: by === 'village' ? null : 'The Iron Wolves', n});
  for (const seed of [44, 45, 46]) cases.push({kind: 'cultraid', won: false, n: 4, seed, lv: 6}, {kind: 'lend', won: false, n: 4, seed, rival: 'The Iron Wolves'});
  let carried = 0, lostWithDown = 0;
  for (const C of cases){ const e = Object.assign({id: 5, seed: C.seed || 77, party: mk(C.n), lv: C.lv || 12, grade: 3, fam: 'undead', land: {terrain: 'farm', region: 'vellmarch'}, where: 'X', sub: 'X'}, C);
    const sc = BS.beyondScene(e), r = RN.newScene(sc.o), tag = `${C.kind}${C.by ? ' by ' + C.by : ''}, ${C.n} heroes`; let n = 0, off = 0, bad = null, started = false;
    while (!r.result && n++ < 6000){ RN.sceneStep(r); const S = r.scene;
      if (S.carrying && S.phase !== 'fight'){ started = true;
        for (const h of r.heroes){ if (!h.borneBy) continue; const F0 = r.heroes.concat(r.npcs).find(q => q.id === h.borneBy); if (!F0){ bad = `${h.name} is borne by nobody`; break; } if (Math.hypot(F0.x - h.x, F0.y - h.y) > .8) off++; }
        if ((S.phase === 'leave' || (S.beats[S.bi] && S.beats[S.bi][0] === 'bear')) && r.heroes.some(h => h.downed && !h.borneBy)) bad = bad || 'one of the fallen is left lying as the others go'; } }
    if (!r.result) out.push(F('error', 'logic', `A carry-out never ends (${tag}).`, 'src/sim/run.js carryBeat'));
    if (bad) out.push(F('error', 'logic', `A carry-out: ${bad} (${tag}).`, 'src/sim/run.js carryStep'));
    if (off > 4) out.push(F('error', 'logic', `A carry-out: the borne drift from whoever bears them (${off} ticks, ${tag}).`, 'src/sim/run.js carryStep'));
    const down = r.heroes.filter(h => h.downed);
    if (C.kind === 'rescue'){ if (!started || !down.length || down.some(h => !h.borneBy)) out.push(F('error', 'logic', `A rescue does not carry its fallen out (${tag}).`, 'src/view/beyondscene.js, src/sim/scene.js beyond_rescue'));
      else carried++;
      if (C.by === 'village' && !r.heroes.some(h => h.litter)) out.push(F('error', 'logic', `The village's bearers bring no litter (${tag}).`, 'src/sim/run.js carryBeat'));
      if (r.heroes.filter(h => !h.downed).some(h => !h.limp)) out.push(F('error', 'logic', `Someone who came round in a rescue strolls out (${tag}).`, 'src/sim/run.js carryBeat')); }
    else if (down.length){ lostWithDown++; if (down.some(h => !h.borneBy)) out.push(F('error', 'logic', `A lost fight leaves its fallen lying (${tag}).`, 'src/sim/run.js rallyCarry')); } }
  // the road's own scenes never carry: their results are the sim's
  for (const [id, S] of Object.entries(SC.SCENES)) if ((S.carry || S.fallen) && !/^beyond_/.test(id)) out.push(F('error', 'logic', `The road scene ${id} carries its fallen: a carry-out is for the scenes watched from their notes only.`, 'src/sim/scene.js'));
  if (!/bearsNow\(run, e\)/.test(read('src/view/world.js')) || !/drawLitter\(/.test(read('src/view/world.js'))) out.push(F('error', 'ui', 'The view no longer draws the fallen borne (over a shoulder or on a litter).', 'src/view/world.js'));
  if (!out.length) out.push(F('info', 'logic', `Carried out, never strolling: ${carried} rescues borne on litters and shoulders, ${lostWithDown} lost fights carrying their fallen.`, 'src/sim/run.js carryBeat'));
  return out; }

export async function instincts(){
  const out = [], hud = read('src/view/hud.js'), TP = await imp('src/view/tips.js'), t = TP.tipOf('instincts');
  if (!/this\.tipT\(g, 'INSTINCTS', x \+ 10, by, FAINT, 'left', 'instincts'\)/.test(hud)) out.push(F('error', 'ui', 'The hero page has no INSTINCTS heading with its tip.', 'src/view/hud.js'));
  if (/'ABILITIES'/.test(hud)) out.push(F('error', 'language', 'The hero page still says ABILITIES (the user chose INSTINCTS).', 'src/view/hud.js'));
  if (!t || !/never chosen/.test(t.forWhat || '') || !/four/.test(t.forWhat || '') || !t.how) out.push(F('error', 'language', 'The INSTINCTS tip does not say they are always used and never chosen, that four skills are carried, or how.', 'src/view/tips.js instincts'));
  if (!out.length) out.push(F('info', 'ui', 'INSTINCTS on the hero page, its tip plain: the calling\'s own moves, always used; skills learned, four carried.', 'src/view/hud.js'));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await quests(), ...await master(), ...await pace(), ...await paceTools(), ...await squads(), ...await carry(), ...await instincts()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
