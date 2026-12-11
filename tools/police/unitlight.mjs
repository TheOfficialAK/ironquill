// People lit as a whole, and the whole screen (iq-m5-113; the user, 3 Nov, on the installed app: "see how the shadows
// are on top of the heroes" and "also the black bar below").
//   static  the light's mask of people is built and laid over the light before the multiply (view/world.js with
//           view/unitlight.js); the canvas takes the whole screen in the game and the start page alike
//           (view/screenfit.js); the status strip's ground runs up to the screen's top edge (view/header.js)
//   live    (with a game server up, PORT) tools/unitlight113.cjs stages a lit dungeon (along a wall at 1x and 1.6x, by a
//           wall light, in play), the Guild Quarter and a town at night, the Company's camp and a road scene, and has
//           the game draw each frame lit, unlit and without each person in turn: the light on each person's pixels must
//           not change across their body by a hard edge (pixels three apart whose light differs by over a quarter) or
//           spread widely; and the same frame lit the old way must still show the edge (so the stage still tests it)
//   cards   (with PORT) the decision cards' buttons pressed as a player would (tools/cardpress113.cjs)
// The foot and top of every screen on the installed iPhone are checked by the UI audit (tools/uiaudit.cjs, "iPhone 17 Pro
// installed": a window reported 63 px short of the screen).
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { ROOT, F } from './lib.mjs';

export const LIMIT = {edge: .05, edgeSpread: .2, spread: .35, oldEdge: .05};      // (a hard edge: pixels three apart jump, and the light on the body is split, not a spark here and there)
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

export async function stat(){
  const out = [], W = read('src/view/world.js'), U = read('src/view/unitlight.js'), B = read('src/boot.js'), M = read('src/main.js'), H = read('src/view/header.js'), I = read('index.html');
  for (const k of ['notePerson(', 'noteCover(', 'finishUnitLight(', 'sampleFeet(', 'UL.M']) if (!W.includes(k)) out.push(F('error', 'lighting', `view/world.js no longer calls ${k}: people would take the light of what is behind them on the screen again.`, 'src/view/world.js'));
  if (!/UNITLIGHT = \{on: true/.test(U)) out.push(F('error', 'lighting', 'People lit as a whole is switched off (UNITLIGHT.on).', 'src/view/unitlight.js'));
  for (const [f, s] of [['src/boot.js', B], ['src/main.js', M]]) if (!/ch = fullHeight\(\)/.test(s)) out.push(F('error', 'ui', `${f} sizes its canvas without view/screenfit.js fullHeight(): an installed app's short window leaves a black band at the foot.`, f));
  // (title-centre, 11 Dec, the user: the title off-centre on a cold launch) the canvas at the page's own width, never
  // innerWidth, which is a zoomed-out view's on a cold launch of the installed app; and measured again while the start page shows
  for (const [f, s] of [['src/boot.js', B], ['src/main.js', M]]) if (!/cw = fullWidth\(\)/.test(s) || !/screenKey\(\)/.test(s)) out.push(F('error', 'ui', `${f} sizes its canvas without view/screenfit.js fullWidth() or no longer measures again (screenKey): on a cold launch the start page's title sits off-centre, past the right edge.`, f));
  // iq-m5-123: the translucent status bar gives an installed app on iOS 26 a web view one status bar short at the foot
  // (WebKit bug 301108): a black band nothing can paint, and a canvas sized past the window cuts its buttons
  if (/apple-mobile-web-app-status-bar-style" content="black-translucent"/.test(I)) out.push(F('error', 'ui', 'index.html asks for the translucent status bar: on iOS 26 an installed app then ends a status bar short of the screen\'s foot (a black band). Use the opaque "black".', 'index.html'));
  const SF = read('src/view/screenfit.js'), body = (SF.match(/export function fullHeight\(\)\{([^\n]*)/) || [])[1] || '';
  if (/screen\.height|lvh/.test(body)) out.push(F('error', 'ui', 'view/screenfit.js sizes the canvas past the window (the screen\'s height or 100lvh): on an installed iPhone the part past the window never shows and the start page\'s button is cut.', 'src/view/screenfit.js'));
  if (!/g\.fillRect\(0, 0, W, top \+ H0\)/.test(H)) out.push(F('error', 'ui', 'The status strip\'s ground no longer runs up to the screen\'s top edge.', 'src/view/header.js'));
  if (!out.length) out.push(F('info', 'lighting', 'People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.', 'src/view/unitlight.js'));
  return out; }

export async function frames(){      // (the frames in a folder of their own, iq-m5-129: on a shared machine two runs at once read each other's results)
  const out = [], port = process.env.PORT; if (!port) return [F('info', 'lighting', 'The people-lit-as-a-whole frames were skipped (serve the folder and set PORT to include them).', 'tools/unitlight113.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'lighting', `No game server on port ${port}: the people-lit-as-a-whole frames were skipped.`, 'tools/unitlight113.cjs')]; }
  const dir = `/tmp/police-unitlight113-${port}-${process.pid}`; try { execSync(`node tools/unitlight113.cjs ${dir} ${port}`, {cwd: ROOT, timeout: 900000, stdio: 'pipe'}); } catch (e){ return [F('error', 'police', `tools/unitlight113.cjs failed: ${String(e.stderr || e.message).trim().split('\n').slice(-3).join(' ').slice(0, 200)}`, 'tools/unitlight113.cjs')]; }
  if (!fs.existsSync(dir + '/unitlight113.json')) return [F('error', 'police', 'tools/unitlight113.cjs wrote no results.', 'tools/unitlight113.cjs')];
  const J = JSON.parse(fs.readFileSync(dir + '/unitlight113.json', 'utf8')), R = J.results; let n = 0, oldHard = 0;
  for (const e of J.errors || []) out.push(F('error', 'lighting', `A page error while drawing: ${e.slice(0, 160)}`, 'tools/unitlight113.cjs'));
  for (const [k, r] of Object.entries(R)){ if (r.error){ out.push(F('error', 'lighting', `${k}: ${r.error}`, 'tools/unitlight113.cjs')); continue; }
    const U = (r.units || []).filter(u => !u.skipped); if (!U.length){ out.push(F('warn', 'lighting', `${k}: nobody on screen to measure.`, 'tools/unitlight113.cjs')); continue; }
    for (const u of U){ n++; if (u.old && u.old.edge > LIMIT.oldEdge) oldHard++;
      if (u.edge > LIMIT.edge && u.spread > LIMIT.edgeSpread) out.push(F('error', 'lighting', `${k}: ${u.who} is cut by a hard shadow edge (${(u.edge*100).toFixed(1)}% of their pixels three apart differ in light by over a quarter, spread ${u.spread}; at most ${LIMIT.edge*100}% where it spreads over ${LIMIT.edgeSpread}).`, 'src/view/unitlight.js'));
      else if (u.spread > LIMIT.spread) out.push(F('error', 'lighting', `${k}: the light on ${u.who} spreads across their body (${u.spread} of the median, p5 to p95; at most ${LIMIT.spread}).`, 'src/view/unitlight.js')); } }
  if (!oldHard) out.push(F('warn', 'lighting', 'Lit the old way, no staged frame shows the hard edge any more: the stage no longer tests what it was made for.', 'tools/unitlight113.cjs'));
  out.push(F('info', 'lighting', `${n} people measured across ${Object.keys(R).length} lit frames (${oldHard} of them cut by an edge when lit the old way).`, 'tools/unitlight113.cjs')); return out; }

/* the decision cards' buttons pressed as a player would (tools/cardpress113.cjs): the forward camp's question and the
   deeper dungeons' note had their whole-card tap target in front of their buttons, so time stood still with no way on */
export async function cards(){
  const port = process.env.PORT; if (!port) return [F('info', 'ui', 'The decision cards\' buttons were not pressed (serve the folder and set PORT to include it).', 'tools/cardpress113.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'ui', `No game server on port ${port}: the decision cards' buttons were not pressed.`, 'tools/cardpress113.cjs')]; }
  let txt = ''; try { txt = execSync(`node tools/cardpress113.cjs ${port}`, {cwd: ROOT, encoding: 'utf8', timeout: 600000}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
  if (/the cards' buttons work/.test(txt)) return [F('info', 'ui', 'The forward camp\'s question and the deeper dungeons\' note: every button pressed does its work (the realm and the hall).', 'tools/cardpress113.cjs')];
  return txt.trim().split('\n').filter(Boolean).slice(0, 8).map(l => F('error', 'ui', `A decision card's button: ${l}`, 'src/view/hud.js')); }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await stat(), ...await frames(), ...await cards()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'people lit as a whole'); }
