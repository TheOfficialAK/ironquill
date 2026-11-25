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
/* at boot: a mark left behind becomes the last problem */
export function crumbBoot(){ try { const s = localStorage.getItem(KEY); if (!s) return null; localStorage.removeItem(KEY); const c = JSON.parse(s);
  const last = {msg: `The game stopped while drawing ${c.sheet}, at: ${c.at}.`, at: '', ver: c.ver, mode: 'hang', when: c.when};
  localStorage.setItem('ironquill.lasterr', JSON.stringify(last)); return last; } catch (_) { return null; } }
export function lastProblem(){ try { const s = localStorage.getItem('ironquill.lasterr'); return s ? JSON.parse(s) : null; } catch (_) { return null; } }
