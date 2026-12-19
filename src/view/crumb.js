/* Where a frame stopped (iq-m5-335c; the user, 25 Nov: "heroes sheet is the only thing that freezes ... the hero tab
   still doesn't load", on the phone only, never in the checks). A sheet that might hang marks its first frame stage by
   stage in localStorage ('ironquill.hang'); the frame that finishes clears it (main.js frame). A mark still there when the
   game next opens means that frame never finished: it is kept as the last problem ('ironquill.lasterr'), shown on
   SETTINGS as LAST PROBLEM, so a screenshot says where. Only the first frame of each opening writes, so nothing is
   written frame after frame. View only. */
export const CRUMB = {on: false, sheet: '', at: ''};
const KEY = 'ironquill.hang';
export function crumbBegin(sheet){ CRUMB.on = true; CRUMB.sheet = sheet; CRUMB.at = 'start'; write(); }
export function crumb(at){ if (!CRUMB.on) return; CRUMB.at = String(at).slice(0, 60); write(); }
export function crumbEnd(){ if (!CRUMB.on) return; CRUMB.on = false; try { localStorage.removeItem(KEY); } catch (_) {} }
function write(){ try { localStorage.setItem(KEY, JSON.stringify({sheet: CRUMB.sheet, at: CRUMB.at, ver: globalThis.APP_VERSION || '', when: Date.now()})); } catch (_) {} }
/* (411; the user, 19 Dec: "occasionally the game crashes and reloads") a page the phone ends for its memory leaves no error
   to catch: every few seconds while the game is in view a note of where it is and what it holds is kept ('ironquill.alive'),
   taken away when the page is put away or left as it should be (pagehide, hidden). A note still there at the next opening
   means the page ended while in view: it becomes the LAST PROBLEM, with the scene, the renderer and the memory it held. */
const ALIVE = 'ironquill.alive';
let beatAt = -1e9;
export function lifeBeat(now, info){ if (now - beatAt < 4000) return; beatAt = now; try { localStorage.setItem(ALIVE, JSON.stringify(Object.assign({when: Date.now(), ver: globalThis.APP_VERSION || ''}, info()))); } catch (_) {} }
export function lifeClean(){ beatAt = -1e9; try { localStorage.removeItem(ALIVE); } catch (_) {} }
function crashBoot(){ try { const s = localStorage.getItem(ALIVE); if (!s) return null; localStorage.removeItem(ALIVE); const c = JSON.parse(s); if (!c || Date.now() - (c.when || 0) > 3*86400e3) return null;
  const mem = [c.texMB != null ? `pictures on the graphics chip ${c.texMB} MB` : '', c.keptMpx != null ? `pictures kept ${c.keptMpx} Mpx` : '', c.heapMB ? `script memory ${c.heapMB} MB` : ''].filter(Boolean).join(', ');
  const last = {msg: `The game closed without a warning (most likely the phone ended it for memory) in ${c.scene || 'the game'}, drawn ${c.renderer || 'unknown'}${mem ? '; ' + mem : ''}.`, at: '', ver: c.ver, mode: 'crash', when: c.when};
  localStorage.setItem('ironquill.lasterr', JSON.stringify(last)); return last; } catch (_) { return null; } }
/* at boot: a mark left behind becomes the last problem */
export function crumbBoot(){ crashBoot(); try { const s = localStorage.getItem(KEY); if (!s) return null; localStorage.removeItem(KEY); const c = JSON.parse(s);
  const last = {msg: `The game stopped while drawing ${c.sheet}, at: ${c.at}.`, at: '', ver: c.ver, mode: 'hang', when: c.when};
  localStorage.setItem('ironquill.lasterr', JSON.stringify(last)); return last; } catch (_) { return null; } }
export function lastProblem(){ try { const s = localStorage.getItem('ironquill.lasterr'); return s ? JSON.parse(s) : null; } catch (_) { return null; } }
