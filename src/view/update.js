/* The version as a button (iq-m5-241, the user, 11 Nov: "the version number itself becomes a button, so they no longer have
   to delete the app from the Home Screen to get a new build"). Wherever the version shows (the start page's foot, the
   Guild screen's SETTINGS), it is a small plate; a tap asks the server for the build it has now (index.html fetched past
   every cache and the service worker, `?__fresh`), and:
     - the same build: UP TO DATE for a moment;
     - a newer one: the guild saved (here and to the cloud) first, then the service worker asked to fetch the new build
       (registration.update(); the waiting worker told to skip waiting; its activation clears the old caches, sw.js), and
       the page reloaded once it has taken over (controllerchange), or after a few seconds whatever happens;
     - no answer: NO CONNECTION for a moment.
   Never while time away is being settled or a contract is being replayed into place (UPDATE_WAIT says why). Works the same
   in an app installed on the Home Screen (iOS keeps the service worker; a reload in place loads the new shell). */
export const UPD = {state: 'idle', until: 0, latest: null, why: null};
export const UPD_WORDS = {idle: null, checking: 'CHECKING...', saving: 'SAVING...', updating: 'UPDATING...', current: 'UP TO DATE', offline: 'NO CONNECTION', wait: 'NOT NOW', failed: 'TRY AGAIN'};
export const UPD_TUNE = {show: 2.6, reload: 8000, cloud: 5000};
const now = () => performance.now()/1000;
/* the plate's words: the version, or what a tap is doing */
export function versionWords(){ if (UPD.until && now() > UPD.until && !/checking|saving|updating/.test(UPD.state)){ UPD.state = 'idle'; UPD.until = 0; }
  return UPD_WORDS[UPD.state] || String(globalThis.APP_VERSION || 'dev').toUpperCase(); }
/* the build the server has now, read from index.html's APP_VERSION */
export async function serverBuild(){ const r = await fetch('index.html?__fresh=' + Date.now(), {cache: 'no-store'}); if (!r.ok) throw new Error('http ' + r.status);
  const m = (await r.text()).match(/APP_VERSION\s*=\s*'([^']+)'/); return m ? m[1] : null; }
const flash = (state, why) => { UPD.state = state; UPD.why = why || null; UPD.until = now() + UPD_TUNE.show; return state; };
/* a tap on the plate. o: {busy() a reason not to now, or null; save() the local save; flush() a promise of the cloud's} */
export async function checkUpdate(o = {}){
  if (/checking|saving|updating/.test(UPD.state)) return UPD.state;
  const busy = o.busy && o.busy(); if (busy) return flash('wait', busy);
  UPD.state = 'checking'; UPD.until = 0; let latest = null;
  try { latest = await serverBuild(); } catch (e){ return flash('offline'); }
  if (!latest || latest === globalThis.APP_VERSION) return flash('current');
  UPD.latest = latest; UPD.state = 'saving';
  try { o.save && o.save(); } catch (e) {}
  try { if (o.flush) await Promise.race([o.flush(), new Promise(r => setTimeout(r, UPD_TUNE.cloud))]); } catch (e) {}
  UPD.state = 'updating';
  const reload = (() => { let done = false; return () => { if (done) return; done = true; (o.reload || (() => location.reload()))(); }; })();
  const SW = navigator.serviceWorker, reg = SW && await SW.getRegistration().catch(() => null);
  if (!reg){ reload(); return 'updating'; }
  SW.addEventListener('controllerchange', reload);
  const skip = w => { try { w.postMessage({type: 'skipWaiting'}); } catch (e) {} };
  const watch = w => { if (!w) return; if (w.state === 'installed') skip(w); else w.addEventListener('statechange', () => { if (w.state === 'installed') skip(w); if (w.state === 'activated') reload(); }); };
  reg.addEventListener('updatefound', () => watch(reg.installing));
  try { await reg.update(); } catch (e) {}
  watch(reg.waiting || reg.installing);
  if (!reg.waiting && !reg.installing && reg.active && !SW.controller) reload();      // (no worker in charge of the page: a reload is all it takes)
  setTimeout(reload, UPD_TUNE.reload);      // (whatever happens, the new build is asked for)
  return 'updating'; }
export const UPDATE_TIPS = {
  version: {title: 'The version', what: 'The build of the game this device is running. Tap it to look for a newer one.', forWhat: 'Getting a new build without removing the app from the Home Screen.',
    how: 'Tap the version (at the foot of the start page, or on SETTINGS). UP TO DATE: you have the newest. Otherwise the guild is saved, here and to the cloud, and the game reloads into the new build. Not while time away is being settled.', page: 'time'},
  changelog: {title: 'What\'s new', what: 'A short list of the newest updates: when each came and what it brought, newest first.', forWhat: 'Keeping track of what changed in the game, and when.',
    how: 'Tap WHAT\'S NEW beside the version on SETTINGS (under LOOK, SETTINGS AND HELP on the Guild screen). The newest five updates are kept; each new one goes at the top.', page: 'time'}};      /* (iq-m5-315) */
/* the plate: the version (or what a tap is doing) in plain letters on a thin frame, its tap a thumb's height (th, ui units)
   centred on it; hits: where the caller keeps its taps */
export function versionPlate(g, cx, y, th, hits, fn, text, textWidth){ const s = versionWords(), tw = textWidth(s), w = Math.max(64, tw + 16), h = 14, x = Math.round(cx - w/2); y = Math.round(y);
  const col = UPD.state === 'current' ? '#8fd46a' : /offline|failed|wait/.test(UPD.state) ? '#e0a060' : /checking|saving|updating/.test(UPD.state) ? '#f2c55e' : '#8c84a6';
  g.fillStyle = 'rgba(20,16,32,.6)'; g.fillRect(x, y, w, h); g.fillStyle = '#3e3854'; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h);
  text(g, s, Math.round(cx - tw/2), y + 3, col);
  const H = Math.max(h + 4, th || 0); hits.push({x: x - 6, y: Math.round(y + h/2 - H/2), w: w + 12, h: H, fn, tip: 'version', ver: true}); return {x, y, w, h}; }
