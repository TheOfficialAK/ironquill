/* Pictures gone blank, seen and healed (iq-m5-418, the user, 22 Dec: "the screens randomly go spastic until i close fully
   and reload"; every word, icon, portrait and hero missing while the panels, floors and some foes still drew).
   What the game paints once and keeps (the painted sheet, gfx/tabletop.js; the letters, gfx/font.js; every figure's
   and building's painting) lives in canvases, and a phone may drop what canvases hold (iOS when its graphics process is
   ended, most often while the app is put away). Nothing tells the game: it goes on laying blank pictures, and whatever it
   paints afresh from the blank sheet is blank too, until the page is loaded again.
   So every HEAL.every seconds, and at once on coming back, one solid pixel of the painted sheet and one of a small kept
   canvas are laid beside a fresh one on a tiny canvas and read. Blank twice running: the game is saved, why is written down
   (localStorage 'ironquill.heals', the last five), and the page loads itself again and goes straight back to the same
   screen with no CONTINUE (HEAL_KEY). At most HEAL.max times in HEAL.span seconds, then it says so and leaves it to the
   player, so a phone that cannot hold the pictures never loops. View only */
export const HEAL = globalThis.__IQ_HEAL = {on: true, every: 3, again: .4, max: 3, span: 600, fresh: 90, looks: 0, bad: 0, why: null, went: false, shy: false};
export const HEAL_KEY = 'ironquill.healed', HEAL_LOG = 'ironquill.heals';
let P = null, S = null, next = 0;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };      // (drawlint: two, made once and kept)
/* why the kept pictures are no good, or null: sheet the painted sheet, at an opaque pixel of it */
export function lookBlank(sheet, at){ HEAL.looks++;
  if (!S){ S = mk(8, 8); const q = S.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 8, 8); }
  if (!P) P = mk(3, 1).getContext('2d');
  let d; try { P.setTransform(1, 0, 0, 1, 0, 0); P.globalAlpha = 1; P.globalCompositeOperation = 'source-over'; P.clearRect(0, 0, 3, 1); P.fillStyle = '#fff'; P.fillRect(0, 0, 1, 1);
    P.drawImage(sheet, at[0], at[1], 1, 1, 1, 0, 1, 1); P.drawImage(S, 4, 4, 1, 1, 2, 0, 1, 1); d = P.getImageData(0, 0, 3, 1).data; } catch (e){ d = null; }
  if (!d || d[3] < 200){ P = null; return 'nothing new can be painted'; }      // (the little canvas itself no good: a fresh one next time)
  return d[7] < 200 && d[11] < 200 ? 'every kept picture is blank' : d[7] < 200 ? 'the painted sheet is blank' : d[11] < 200 ? 'a kept picture is blank' : null; }
export const healSoon = () => { next = 0; };
const heals = () => { try { return JSON.parse(localStorage.getItem(HEAL_LOG) || '[]'); } catch (e){ return []; } };
/* words over the game, laid by the page itself and not the canvas: the letters the game keeps are blank then. With card,
   a notice that a tap puts away; else the cover while the page loads itself again */
let D = null;
export function healWords(title, text, card){ if (typeof document === 'undefined' || !document.body) return; healQuiet(); D = document.createElement('div'); const q = document.createElement('div');
  D.style.cssText = 'position:fixed;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;font-family:Jersey,sans-serif;text-align:center;' + (card ? 'pointer-events:none' : 'background:#07060a');
  q.style.cssText = 'max-width:280px;padding:18px 22px;color:#d8cfb8;font-size:22px;line-height:1.15;' + (card ? 'pointer-events:auto;background:#14111a;border:2px solid #8a6a34' : '');
  const h = document.createElement('div'); h.textContent = title; h.style.cssText = 'color:#ecc978;font-size:34px;margin-bottom:8px'; const p = document.createElement('div'); p.textContent = text; q.append(h, p); D.append(q);
  if (card) q.addEventListener('pointerdown', e => { e.stopPropagation(); healQuiet(); }); document.body.append(D); }
export function healQuiet(){ if (D){ D.remove(); D = null; } }
/* a drawn frame (main.js frameBody): now in seconds; o: {sheet, at, busy() a reason to wait, or null, save() true once the
   game is safe on the device, seen(why) told at the first blank look, info() what to write down, screen() where the player was, go(why) loads the page again} */
export function healTick(now, o){ if (!HEAL.on || HEAL.went || now < next || !o.sheet) return false; next = now + HEAL.every;
  const why = lookBlank(o.sheet, o.at); if (!why){ HEAL.bad = 0; if (HEAL.shy){ HEAL.shy = false; healQuiet(); } return false; }
  HEAL.why = why; next = now + HEAL.again; if (++HEAL.bad === 1){ if (o.seen) o.seen(why); if (!o.busy()) o.save(); return false; }      // (saved at the first look: a phone that drops the pictures often ends the page right after)
  if (o.busy()) return false;
  const L = heals(), t = Date.now();
  if (L.filter(h => t - h.t < HEAL.span*1000).length >= HEAL.max){ next = now + 60; if (!HEAL.shy){ HEAL.shy = true; healWords('PICTURES LOST', 'Your phone keeps dropping the game\'s pictures. The guild is saved: please close the game fully and open it again.', true); } return false; }
  if (!o.save()){ next = now + 10; return false; }      // (a save that fails: nothing is loaded again until one is good)
  HEAL.went = true; const line = Object.assign({t, why}, o.info ? o.info() : null);
  try { localStorage.setItem(HEAL_LOG, JSON.stringify(L.concat(line).slice(-5))); localStorage.setItem(HEAL_KEY, JSON.stringify({t, at: plain(o.screen && o.screen())})); } catch (e) {}
  console.warn('(pictures) ' + why + ': the game saved and loading itself again', JSON.stringify(line));
  healWords('IRONQUILL', 'The pictures are being drawn again.'); o.go(why); return true; }
/* the screen the player was on, only if it can be written down whole */
const plain = m => { let ok = true; try { const s = JSON.stringify(m, (k, v) => { if (typeof v === 'function' || v instanceof Map || v instanceof Set) ok = false; return v; }); return ok && s && s.length < 20000 ? JSON.parse(s) : null; } catch (e){ return null; } };
/* the page just loaded itself again for this: {t, at} once, else null */
export function healedNow(){ try { const h = JSON.parse(localStorage.getItem(HEAL_KEY) || 'null'); if (!h) return null; localStorage.removeItem(HEAL_KEY); return Date.now() - h.t < HEAL.fresh*1000 ? h : null; } catch (e){ return null; } }
