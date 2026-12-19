// Frame pacing at 60, 90 and 120 Hz (412, the outside audit's item 6: SMOOTH on a 90 Hz screen settled at 45): view/
// framepace.js drawNow, a deadline every 1000/want ms with its fraction carried, fed each screen's callbacks for ten
// seconds (tools/framepace412.mjs): SMOOTH about 60 on every screen, the default about 30, quiet about FPS.quiet, an
// input drawn at once, a stall never caught up with a burst.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'frame pacing at 60, 90 and 120 Hz (412)', AT = 'src/view/framepace.js drawNow';
export async function data(){ const T = await imp('tools/framepace412.mjs'), r = T.run();
  return [...r.out.map(t => F('error', AREA, t.replace(/\.?$/, '.'), AT)), F('info', AREA, r.info, AT)]; }
