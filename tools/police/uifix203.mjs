// The user's notes of 11 Nov on the installed app (iq-m5-203), each held by a check:
//   data   (2)  a number or range is one colour, whole: the tint's mask takes a range's joiner ("12-18%", "+12–18%",
//               "12% to 18%", "x1.05") and a code is still left plain (iq-m5-014, A1-2); a range never breaks over two
//               lines (gfx/font.js wrap); every affix range the game writes is tinted whole
//   sim    (14) the dungeon's chronicle never shows a raw number with more than two decimals (a hero's fitted gain read
//               "+0.029947372828 power"): real contracts played, every line read by the language engine's long-decimal rule
//   static (3)  the realm feed scrolls inside its sheet, newest at its foot, and nothing else does (the other sheets keep
//               their pages: the Text rule); the page itself never drags (index.html's touch-action and overscroll)
//   static (16) the screen kept awake (the Wake Lock asked for again on coming back), the screensaver after 30 minutes,
//               a few frames a second, drifting, a touch that wakes it swallowed, off for automated browsers
//   static (8, 10, 11, 19) the HEROES list's pins, the HALL tab up from the vault level, the raid's free camera, a sheet's
//               way back never the sheet object (the reach check holds it in general)
//   tools  (with PORT) tools/uifix203.cjs presses each of them in the real game
// Run on its own: node tools/police/uifix203.mjs
import { execSync } from 'child_process';
import { F, read, ROOT } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function data(){
  await imp('src/sim/run.js');      // (loaded first: sim/items.js imported on its own meets a circular import's order)
  const out = [], { numMask } = await imp('src/gfx/legible.js'), { wrap } = await imp('src/gfx/font.js'), I = await imp('src/sim/items.js');
  const whole = s => { const m = numMask(s); return !!m && [...s].every((c, i) => m[i] || c === ' ' && false); };
  const spans = s => { const m = numMask(s), r = []; if (!m) return r; let a = -1; for (let i = 0; i <= s.length; i++){ if (i < s.length && m[i]){ if (a < 0) a = i; } else if (a >= 0){ r.push(s.slice(a, i)); a = -1; } } return r; };
  for (const [s, want] of [['+12–18%', '+12–18%'], ['12-18%', '12-18%'], ['12% to 18%', '12% to 18%'], ['x1.05', 'x1.05'], ['×1.05', '×1.05'], ['3.2% – 4.8%', '3.2% – 4.8%'], ['(8–12%)', '8–12%'], ['+5–8 damage', '+5–8']]){
    const sp = spans(s); if (sp.length !== 1 || sp[0] !== want) out.push(F('error', 'ui', `The number tint splits "${s}" into ${JSON.stringify(sp)}: a range is one colour, whole.`, 'src/gfx/legible.js numMask', 'The joiner between two numbers takes their tint (RANGE).')); }
  for (const s of ['iq-m5-014', 'A1-2', 'm5-2']) if (spans(s).length) out.push(F('error', 'ui', `The number tint colours the code "${s}".`, 'src/gfx/legible.js numMask'));
  for (const [s, w] of [['Raises damage by roughly 12% to 18% on every swing of the blade', 80], ['the range runs 3 – 5 days here and there', 60], ['a fine roll at 12-18% of the range', 50]]){
    const L = wrap(s, w), joined = L.join('\n'); if (/\d%?\s*\n\s*(to|–|-)\s|(\bto|–|-)\s*\n\s*[+\-]?\d/.test(joined)) out.push(F('error', 'ui', `A range broke over two lines: ${JSON.stringify(L)}.`, 'src/gfx/font.js wrap keepRanges')); }
  // every affix range the game writes (low-high%: the forge's reforge plan, the affix tips) is tinted whole. The item card
  // no longer writes ranges: it says how well an affix rolled in a word (view/itemcard.js rollWord, the owner, 14 Dec)
  let n = 0; for (const st of Object.keys(I.STATS)) for (let t = 1; t <= 5; t++){ const R = I.affixRange({st, tier: t, v: 0}); if (!R) continue; n++;
    const s = `${I.pc(R[0]).replace('%', '')}-${I.pc(R[1])}`, sp = spans(s); if (sp.length !== 1 || sp[0] !== s) out.push(F('error', 'ui', `The affix range "${s}" (${st}, tier ${t}) is not tinted whole: ${JSON.stringify(sp)}.`, 'src/sim/items.js affixRange')); }
  for (const [v, want] of [[.029947372828, '3%'], [.0123, '1.2%'], [.25, '25%']]) if (I.pc(v) !== want) out.push(F('error', 'language', `pc(${v}) reads "${I.pc(v)}", not "${want}".`, 'src/sim/items.js pc'));
  if (I.gainText({gain: .029947372828, ch: {dps: .029947372828}, main: 'dps'}) !== ' (+3% damage a second)') out.push(F('error', 'language', `A fitted gain reads "${I.gainText({gain: .0299, ch: {dps: .0299}, main: 'dps'})}".`, 'src/sim/items.js gainText'));
  out.push(F('info', 'ui', `Numbers tinted whole: ranges, codes and wrapping checked; ${n} affix ranges tinted whole.`, 'src/gfx/legible.js'));
  return out; }

/* real contracts played, every chronicle line read for raw decimals (the user's point 14) */
export async function sim(o = {}){
  const out = [], { newRun, step } = await imp('src/sim/run.js'), { wordFaults } = await imp('tools/police/language.mjs'), only = new Set(['long-decimal']);
  const R = await imp('tools/realopts.mjs'); let lines = 0, runs = 0, gains = 0; const seen = new Set();
  const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
  for (const [seed, grade] of o.runs || [[11, 1], [23, 2], [37, 3], [41, 4], [53, 5]]){ let run;
    try { const site = R.gradeSites(grade)[seed % R.gradeSites(grade).length]; run = newRun(Object.assign(R.realOpts(site, seed), {seed, party: LINE.map(([name, cls]) => ({name, cls, lv: Math.max(1, site.level - 2)}))})); } catch (e){ out.push(F('warn', 'language', `A contract for the chronicle check could not be built: ${e.message}`, 'tools/police/uifix203.mjs')); run = null; }
    if (!run) continue; runs++; for (let t = 0; t < 40000 && !run.result; t++) step(run);
    for (const L of run.log || []){ const s = String(L.text || L); lines++; if (/puts on|hands /.test(s)) gains++;
      if (/  \(\+/.test(s) && !seen.has(s)){ seen.add(s); out.push(F('error', 'language', `A chronicle line has a double space before its gain: "${s.slice(0, 120)}"`, 'src/sim/run.js obtain')); }
      for (const f of wordFaults(s, only)){ if (seen.has(s)) continue; seen.add(s); out.push(F('error', 'language', `A chronicle line ${f.says}: "${s.slice(0, 120)}"`, 'src/sim/run.js obtain', 'Write the number as the card does: sim/items.js pc, num or gainText.')); } } }
  out.push(F('info', 'language', `${runs} contracts played: ${lines} chronicle lines read for raw decimals (${gains} of them a hero fitting a find).`, 'src/sim/run.js'));
  return out; }

export async function statics(){
  const out = [], H = read('src/view/hud.js'), M = read('src/main.js'), S = read('src/view/saver.js'), X = read('index.html');
  // (3) the feed scrolls; nothing else does
  const users = [...H.matchAll(/this\.scrollBlocks\(g, '(\w+)'/g)].map(r => r[1]);
  if (!users.includes('feed')) out.push(F('error', 'ui', 'The realm feed does not scroll inside its sheet (scrollBlocks).', 'src/view/hud.js feedSheet'));
  for (const k of users) if (k !== 'feed' && k !== 'wall') out.push(F('error', 'ui', `The sheet '${k}' scrolls: only the realm feed and the wall scroll (the user, 11 and 30 Nov); every other sheet keeps its pages.`, 'src/view/hud.js'));
  { const a = H.indexOf('  feedSheet('), b = H.indexOf('\n  }\n', a), FS = H.slice(a, b);
    if (!/for \(let i = 0; i < F\.length; i\+\+\)/.test(FS)) out.push(F('error', 'ui', 'The realm feed is not laid oldest first (the newest belongs at its foot).', 'src/view/hud.js feedSheet'));
    if (!/\{bottom: true\}/.test(FS)) out.push(F('error', 'ui', 'The realm feed does not open at its foot.', 'src/view/hud.js feedSheet')); }
  if (!/drag\.scroll/.test(M) || !/scrollFling\(\)/.test(M)) out.push(F('error', 'ui', 'A finger on the feed\'s list does not scroll it (main.js press, move, tap).', 'src/main.js'));
  if (/scrollbar|overflow-y: *(auto|scroll)/i.test(H)) out.push(F('error', 'ui', 'A scroll bar is drawn.', 'src/view/hud.js'));
  if (!/touch-action: *none/.test(X) || !/overscroll-behavior: *none/.test(X)) out.push(F('error', 'ui', 'The page could drag or bounce (index.html: touch-action none, overscroll-behavior none).', 'index.html'));
  // (16) the screen kept awake, the screensaver
  const SV = await imp('src/view/saver.js');
  if (SV.SAVER.idle !== 1800) out.push(F('error', 'ui', `The screensaver comes on after ${SV.SAVER.idle} s untouched, not 30 minutes.`, 'src/view/saver.js SAVER.idle'));
  if (!(SV.SAVER.fps <= 5)) out.push(F('error', 'ui', `The screensaver draws ${SV.SAVER.fps} frames a second (a few at most, the battery).`, 'src/view/saver.js SAVER.fps'));
  if (!(SV.SAVER.px >= 2 && SV.SAVER.drift <= 180)) out.push(F('error', 'ui', 'The screensaver does not drift (burn-in).', 'src/view/saver.js SAVER'));
  if (!/navigator\.wakeLock\.request\('screen'\)/.test(S) || !/visibilitychange/.test(S)) out.push(F('error', 'ui', 'The screen is not kept awake, or the wake lock is not asked for again on coming back.', 'src/view/saver.js keepAwake'));
  if (!/catch \(e\)/.test(S)) out.push(F('error', 'ui', 'The wake lock is not silent where unsupported.', 'src/view/saver.js'));
  if (!/touched\(performance\.now\(\)\)/.test(M) || !/SV\.swallow\)\{ SV\.swallow = false/.test(M)) out.push(F('error', 'ui', 'A touch on the screensaver is not swallowed.', 'src/main.js press, tap'));
  if (!/saverTick\(now,/.test(M)) out.push(F('error', 'ui', 'The screensaver is not ticked by the frame.', 'src/main.js frame'));
  if (!/navigator\.webdriver/.test(S)) out.push(F('error', 'ui', 'The screensaver would come on under the tools\' automated browsers.', 'src/view/saver.js'));
  // the SETTINGS sheet (the user's answer, 11 Nov): the choices as signed off, kept in the save, read each frame, a tile and a row
  { const SH = await imp('src/view/sheets.js');
    if (JSON.stringify(SV.SAVER_AFTER.map(x => x[0])) !== '[900,1800,3600,0]' || JSON.stringify(SV.PHONE_LOCK.map(x => x[0])) !== '[3600,0]') out.push(F('error', 'ui', 'SETTINGS offers other choices than 15 min, 30 min, 1 hour, never and after an hour, never.', 'src/view/saver.js'));
    const d = SV.settingsOf({}); if (d.saver !== 1800 || d.lock !== 3600) out.push(F('error', 'ui', 'SETTINGS\' defaults are not 30 minutes and after an hour.', 'src/view/saver.js settingsOf'));
    if (!SH.SHEETS.settings || !SH.GUILD_TILES.some(t => t[0] === 'settings')) out.push(F('error', 'ui', 'SETTINGS has no row in the table of sheets or no tile on the Guild screen.', 'src/view/sheets.js'));
    if (!/applySettings\(guild\)/.test(M)) out.push(F('error', 'ui', 'The SETTINGS are not applied each frame.', 'src/main.js')); }
  // (8) the HEROES list's pins; (10) the HALL tab; (11) the raid's free camera
  if (!/tip: 'heroWhere'/.test(H) || !/  showHero\(n\)\{/.test(H)) out.push(F('error', 'ui', 'A hero\'s row on the HEROES list has no way to show where they are.', 'src/view/hud.js rosterScreen'));
  if (!/if \(n === 'hall'\)\{[^\n]*onHallHome/.test(H) || !/hud\.onHallHome = /.test(M)) out.push(F('error', 'ui', 'The HALL tab does not bring the view up from the vault level.', 'src/view/hud.js tabTo'));
  if (!/raidRun \? panRaid/.test(M) || !/onRaidFollow/.test(H) || !/kind: 'hit', x, y, unit: e\.id/.test(read('src/view/world.js'))) out.push(F('error', 'ui', 'A raid locks the camera (a drag must look around freely, a tap follow someone).', 'src/main.js raidView'));
  // (2, the user's photo) the item card's roll bar sat over its range's digits; since 14 Dec (the owner: a card he did not
  // know what to make of) the card draws no bar and no range at all: how well an affix or a power rolled is one word
  { const C = read('src/view/itemcard.js');
    if (/g\.fillRect\(bx \+ at, by \+ \d+, 2, 3\)/.test(C)) out.push(F('error', 'ui', 'The item card still draws a roll bar: how well a piece rolled is a word (rolled high, middling, rolled low, top roll).', 'src/view/itemcard.js'));
    if (!/export const rollWord = /.test(C) || !/rollWord\(rollAt\(a\)\)/.test(C)) out.push(F('error', 'ui', 'The item card does not say in a word how well an affix rolled.', 'src/view/itemcard.js rollWord')); }
  // (new, the user's photo) speech bubbles in the dungeon keep clear of the HUD's boxes and inside the screen
  if (!/this\.runBoxes = \[/.test(H) || !/view\.avoid = /.test(M) || !/this\.avoid \|\| \[\]/.test(read('src/view/world.js'))) out.push(F('error', 'ui', 'Speech bubbles in the dungeon do not keep clear of the HUD\'s boxes (the minimap, the cards, the party panel).', 'src/view/world.js drawLabels'));
  // (found on the way, 11 Nov) no glyph of the font left inside a comment: '&' and '#' drew as '?' from iq-m5-162
  { const FT = read('src/gfx/font.js'); for (const l of FT.split('\n')){ const c = l.indexOf('//'); if (c >= 0 && /'.':R\('/.test(l.slice(c))) out.push(F('error', 'ui', `A glyph of the font sits inside a comment: ${l.slice(c, c + 60).trim()}`, 'src/gfx/font.js')); } }
  // the status strip on a narrow phone (the user, 11 Nov: off an iPhone SE in "Storm and sleet"): the year left out, else a row of its own
  { const HD = read('src/view/header.js'); if (!/clockLine\(G, true\)/.test(HD) || !/three = /.test(HD)) out.push(F('error', 'ui', 'The status strip has no fallback for a narrow phone (the year left out, the clock on a row of its own).', 'src/view/header.js statusStrip')); }
  // the stash's latest note placed by its own height (it ran past the sheet's foot on an iPhone SE)
  if (/para\(last\.text, x \+ 10, y \+ h - 24/.test(H)) out.push(F('error', 'ui', 'The stash\'s latest note is drawn at a fixed spot near the foot, whatever its length.', 'src/view/hud.js stash'));
  return out; }

export async function tools(){
  const port = process.env.PORT; if (!port) return [F('info', 'ui', 'The 11 Nov notes were not pressed in the game (serve the folder and set PORT to include it).', 'tools/uifix203.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'ui', `No game server on port ${port}: the 11 Nov notes were not pressed.`, 'tools/uifix203.cjs')]; }
  let txt = ''; try { txt = execSync(`node tools/uifix203.cjs ${port}`, {cwd: ROOT, encoding: 'utf8', timeout: 900000}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
  if (/the 11 Nov notes work/.test(txt)) return [F('info', 'ui', 'The 11 Nov notes pressed in the game: the feed scrolls newest last, a rival page goes back, the HALL tab, the raid camera, the heroes\' pins, the screensaver, speech clear of the dungeon\'s HUD.', 'tools/uifix203.cjs')];
  return txt.trim().split('\n').filter(l => /FAIL/.test(l)).slice(0, 10).map(l => F('error', 'ui', l.replace(/^FAIL /, ''), 'tools/uifix203.cjs')); }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await data(), ...await sim(), ...await statics(), ...await tools()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
