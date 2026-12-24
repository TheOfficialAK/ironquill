// The start page's first frames and the frame meter's row (start-screen-401, 12 Dec; the user, on an iPhone 16 Pro: the
// title past the right edge and no scene for about a second on a cold launch, "this still happens"; and "the frame meter
// should not overlap ... on existing UI"). Static: src/boot.js draws at the size the game laid (START.laid) and notices a
// canvas resized under it; main.js publishes what it laid and gives the meter its own row. In the browser:
// tools/startcold.cjs (every frame from the first, at the iPhone 16 Pro's size, three saves, the CPU slowed like a phone).
import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
import { ROOT, F } from './lib.mjs';
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
export async function statics(){
  const out = [], B = read('src/boot.js'), M = read('src/main.js'), FMs = read('src/view/framemeter.js');
  if (!/const L = START\.laid/.test(B) || !/canvas\.width !== dev\.W \|\| canvas\.height !== dev\.H/.test(B)) out.push(F('error', 'ui', 'src/boot.js no longer draws the start page at the size the game laid the canvas (START.laid), or no longer notices a canvas resized under it: on a cold launch the title runs past the right edge and the card below the foot until the game takes over.', 'src/boot.js'));
  if (!/START\.laid = \{W, H, us, dpr, safeTop: startTop/.test(M)) out.push(F('error', 'ui', 'main.js layout no longer tells the start page what it laid (START.laid): src/boot.js would draw at its own size onto the game\'s canvas.', 'src/main.js'));
  if (!/export const METER_ROW = \d+/.test(FMs) || !/safeTop \+= dev\.meter/.test(M) || !/meterEnd\(ug, 2, safeTop - dev\.meter \+ 1/.test(M)) out.push(F('error', 'ui', 'The frame meter no longer has a row of its own above the interface: its plate covers the header.', 'src/main.js'));
  const SP = read('src/view/startpage.js'), HD = read('src/view/header.js');
  // (429, the user: "whichever you recommend that blends and suits best") every opening begins on the night sky and the gold title, the very picture iOS shows before it, and the backdrop comes up out of it
  if (!/openStart\('cold', INFO\); drawStart\(/.test(B)) out.push(F('error', 'ui', 'src/boot.js no longer paints the night sky and the title before the browser\'s first paint: the page\'s dark shows between iOS\'s own opening picture and the start page.', 'src/boot.js'));
  if (!/START\.prev = START\.still \? null : START\.sc \|\| 'sky'/.test(SP)) out.push(F('error', 'ui', 'The start page\'s first backdrop no longer comes up out of the night sky it opens on.', 'src/view/startpage.js'));
  for (const l of execSync('node tools/openshots.mjs --check', {cwd: ROOT, encoding: 'utf8'}).split('\n').filter(Boolean)) out.push(F('error', 'ui', `What iOS shows while the app opens: ${l}. Run node tools/openshots.mjs.`, 'icons'));
  if (!/hud\.meterFoot = dev\.meter \? safeTop : 0/.test(M) || !/PY = Math\.max\(h\.meterFoot \|\| 0/.test(HD)) out.push(F('error', 'ui', 'The place name\'s tap area reaches up into the frame meter\'s row again.', 'src/view/header.js'));
  const SWs = read('sw.js');
  if (!/const START_CACHE = 'iq-start'/.test(SWs) || !/k !== START_CACHE/.test(SWs) || !/async function loadNewest/.test(SP)) out.push(F('error', 'ui', 'The start page\'s kept backdrops no longer outlive a new build (sw.js START_CACHE), or the last look is no longer shown while the new build\'s is made (loadNewest): the first launch after every update shows the plain sky.', 'sw.js'));
  // the backdrop by where the Company stays (iq-m5-423): a town's square by night only, never a site, a fair or a forward camp
  const {startScene} = await import('../../src/view/startinfo.js'), {SITES, DAY} = await import('../../src/sim/realm.js'), at = (place, h, phase = 'home') => startScene({clock: h*DAY/24, realm: {trip: {phase, place}}});
  for (const [p, h, want, ph] of [['highmoor', 23, 'town'], ['town', 2, 'town'], ['millbrook', 21, 'town'], ['highmoor', 12, 'hall'], ['hall', 23, 'watch'], [undefined, 23, 'watch'], ['camp:highmoor', 23, 'camp'], [SITES[0].id, 23, 'camp'], [SITES[0].id, 12, 'hall'], ['dyn_gone_1', 23, 'watch'], ['highmoor', 23, 'lair', 'delve']]) if (at(p, h, ph) !== want) out.push(F('error', 'ui', `The start page shows "${at(p, h, ph)}", not "${want}", with the Company at ${p} at ${h}:00.`, 'src/view/startinfo.js startScene'));
  // the owner's painted pages (23 Dec): what is happening comes first, in order, and every page's picture is there, small and kept offline
  const hall = {phase: 'home', place: 'hall'}, S1 = (trip, more) => startScene({clock: DAY/2, realm: Object.assign({trip}, more)}), plan = {raids: {plan: {by: 'cult'}}}, beast = {beasts: {list: [{near: 'highmoor'}]}};
  for (const [got, want, what] of [[S1(hall, plan), 'siege', 'an assault coming'], [S1({phase: 'delve'}, plan), 'lair', 'an assault coming and the Company in a dungeon'], [S1({phase: 'out', dest: 'highmoor'}, plan), 'road', 'an assault coming and the Company riding away'], [S1({phase: 'out', dest: 'highmoor'}, beast), 'beast', 'a great beast by the place it is bound for'], [S1(hall, beast), 'hall', 'a great beast far off'], [S1(hall, Object.assign({}, plan, {beasts: {ask: {}}})), 'siege', 'an assault coming and a beast\'s card waiting']]) if (got !== want) out.push(F('error', 'ui', `The start page shows "${got}", not "${want}", with ${what}.`, 'src/view/startinfo.js startScene'));
  const {SCENE_KINDS, sceneOf} = await import('../../src/view/startscenes.js');
  for (const [id, K] of Object.entries(SCENE_KINDS)) if (K.src){ const p = K.src.slice(2); if (!fs.existsSync(path.join(ROOT, p)) || fs.statSync(path.join(ROOT, p)).size > 40000 || !SWs.includes(`'${p}'`)) out.push(F('error', 'ui', `The start page's "${id}" picture is missing, over 40 KB, or not in the offline list (sw.js SHELL).`, p)); }
  for (const [i, want] of [[{scene: 'hall', stage: 2, day: 1}, 'hall2spring'], [{scene: 'dawn', stage: 2, day: 300}, 'hall2winter'], [{scene: 'hall', stage: 1, day: 1}, SCENE_KINDS.hall1spring ? 'hall1spring' : 'hall'], [{scene: 'night'}, 'watch'], [{scene: 'nowhere'}, 'hall'], [{}, 'hall']]) if (sceneOf(i) !== want) out.push(F('error', 'ui', `A summary of ${JSON.stringify(i)} opens "${sceneOf(i)}", not "${want}".`, 'src/view/startscenes.js sceneOf'));
  // the eyes in the dungeon's doorway stay in its dark (24 Dec; the owner: "eyes drawn wrongly even on the walls of the entryway")
  const {LAIR_EYES} = await import('../../src/view/startpaint.js');
  for (const [x, y, , w] of LAIR_EYES) if (x < 77 || x + w*3 > 101 || y < 126 || y > 151) out.push(F('error', 'ui', `The dungeon start page draws a pair of eyes at ${x},${y}, off the dark of the doorway and onto its stone.`, 'src/view/startpaint.js LAIR_EYES'));
  if (!out.length) out.push(F('info', 'ui', 'The start page draws at the size the game laid; the frame meter has its own row.', 'src/boot.js'));
  return out; }
export async function tools(){
  const port = process.env.PORT; if (!port) return [F('info', 'ui', 'The start page\'s first frames were not checked (serve the folder and set PORT to include it).', 'tools/startcold.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'ui', `No game server on port ${port}: the start page's first frames were not checked.`, 'tools/startcold.cjs')]; }
  let txt = ''; try { txt = execSync(`node tools/startcold.cjs ${port}`, {cwd: ROOT, encoding: 'utf8', timeout: 1500000, env: Object.assign({}, process.env)}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
  if (/start page first frames hold/.test(txt)) return [F('info', 'ui', 'the start page\'s first frames hold on the iPhone 16 Pro: the title centred from the first frame, the card on the screen, the frame meter clear of the interface', 'tools/startcold.cjs')];
  const L = txt.trim().split('\n').filter(l => /^FAIL/.test(l));
  return L.length ? L.slice(0, 8).map(l => F('error', 'ui', `start page first frames: ${l.replace(/^FAIL /, '')}`, 'tools/startcold.cjs')) : [F('error', 'ui', `the start page's first frames check did not finish: ${txt.trim().split('\n').slice(-4).join(' / ')}`, 'tools/startcold.cjs')]; }
if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await statics(), ...await tools()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
