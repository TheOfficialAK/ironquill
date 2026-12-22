/* Tap targets of a thumb's size (iq-m5-215, the history audit's recommendation 6, signed off 11 Nov; the design plan's
   phone rules, 25 Oct: "tap targets are at least 44 px"). A button is often drawn smaller than a fingertip: its tap area
   grows into the free space round it, up to TAP.min CSS px either way, never past halfway to the next button (so two never
   share a point) and never off the screen. Only buttons grow (a hit that does something); a word with a tip keeps its
   own rectangle. Backgrounds (a sheet's "tap outside to close", a dim under a card) never grow and give way to a grown
   button over them. Pure: the HUD's tap (src/main.js tap) and the UI audit's measure (tools/uiaudit.cjs) both call it. */
export const TAP = {min: 44, fail: 40, row: 28, bg: .3};      // (row: a full-width list row's floor, the user's decision of 11 Nov)      // CSS px a target wants, the floor under which the audit fails; a hit over this share of the screen is a background

/* a no-op catch (a sheet's own body, there so a tap on it never falls through and closes it) is a background too */
export const swallow = h => !!h.fn && /^\(\)\s*=>\s*\{\s*\}$/.test(String(h.fn));
const isBg = (h, area) => !h.keep && (h.bg || swallow(h) || h.w*h.h >= TAP.bg*area);      // (keep: a catch that must win, as an open tip's close-anywhere)
const acts = h => !!(h.fn || h.act);

/* each button's tap rectangle, grown into the free space round it: [{h, x, y, w, h2}] in the hits' own units; u is CSS px a unit */
export function tapRects(hits, W, H, u){
  const area = W*H, want = TAP.min/u, B = hits.filter(h => acts(h) && !isBg(h, area) && h.w > 0 && h.h > 0), out = [];
  for (const r of B){
    const nx = Math.max(0, want - r.w), ny = Math.max(0, want - r.h);
    // how far each side may grow: halfway to the next button that shares the row or column, and the screen's edge
    let Ll = nx, Rl = nx, Ul = ny, Dl = ny;
    for (const o of B){ if (o === r) continue;
      const overY = o.y < r.y + r.h && r.y < o.y + o.h, overX = o.x < r.x + r.w && r.x < o.x + o.w;      // (strictly side by side or one above the other: a corner neighbour is split below)
      if (o.x < r.x + r.w && r.x < o.x + o.w && o.y < r.y + r.h && r.y < o.y + o.h) continue;      // (nested or overlapping already: the first drawn keeps the point, as before)
      if (overY){ if (o.x + o.w <= r.x) Ll = Math.min(Ll, (r.x - (o.x + o.w))/2); if (o.x >= r.x + r.w) Rl = Math.min(Rl, (o.x - (r.x + r.w))/2); }
      if (overX){ if (o.y + o.h <= r.y) Ul = Math.min(Ul, (r.y - (o.y + o.h))/2); if (o.y >= r.y + r.h) Dl = Math.min(Dl, (o.y - (r.y + r.h))/2); } }
    Ll = Math.max(0, Math.min(Ll, r.x)); Rl = Math.max(0, Math.min(Rl, W - (r.x + r.w))); Ul = Math.max(0, Math.min(Ul, r.y)); Dl = Math.max(0, Math.min(Dl, H - (r.y + r.h)));
    // the need shared between the two sides, a side held short giving its share to the other
    let L = Math.min(Ll, nx/2), R = Math.min(Rl, nx - L); L = Math.min(Ll, nx - R);
    let U = Math.min(Ul, ny/2), D = Math.min(Dl, ny - U); U = Math.min(Ul, ny - D);
    out.push({hit: r, x: r.x - L, y: r.y - U, w: r.w + L + R, h: r.h + U + D}); }
  // two grown corners that still meet (buttons diagonally apart): split at the middle of the wider gap between them
  for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++){ const a = out[i], b = out[j], A = a.hit, Bh = b.hit;
    if (A.x < Bh.x + Bh.w && Bh.x < A.x + A.w && A.y < Bh.y + Bh.h && Bh.y < A.y + A.h) continue;
    if (!(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h)) continue;
    const gx = Math.max(Bh.x - (A.x + A.w), A.x - (Bh.x + Bh.w)), gy = Math.max(Bh.y - (A.y + A.h), A.y - (Bh.y + Bh.h));
    if (gx >= gy){ const [l, r] = A.x < Bh.x ? [a, b] : [b, a], mid = ((l.hit.x + l.hit.w) + r.hit.x)/2; const e = l.x + l.w; if (e > mid) l.w = mid - l.x; if (r.x < mid){ r.w -= mid - r.x; r.x = mid; } }
    else { const [t, d] = A.y < Bh.y ? [a, b] : [b, a], mid = ((t.hit.y + t.hit.h) + d.hit.y)/2; const e = t.y + t.h; if (e > mid) t.h = mid - t.y; if (d.y < mid){ d.h -= mid - d.y; d.y = mid; } } }
  return out; }

/* the hit a tap at (x, y) takes: the first whose own rectangle holds it, as always; when that is a background (or there is
   none), the nearest button whose grown rectangle holds it, from the layer above that background only (what comes before
   it in the list: a card's buttons over its body, a sheet's over its "tap outside"), never one it covers */
export function tapHit(hits, x, y, W, H, u){
  const area = W*H, inside = h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h;
  const i0 = hits.findIndex(inside), first = i0 >= 0 ? hits[i0] : null;
  if (first && !isBg(first, area)){ if (!first.near) return first;
    // people standing close (near: a body's middle and its rank): the one under the finger, not the first drawn
    const D = h => Math.hypot(h.near[0] - x, h.near[1] - y) + h.near[2]*1e4;
    return hits.reduce((b, h) => h !== b && h.near && inside(h) && D(h) < D(b) ? h : b, first); }
  let best = null, bd = 1e9;
  for (const R of tapRects(i0 >= 0 ? hits.slice(0, i0) : hits, W, H, u)) if (x >= R.x && x <= R.x + R.w && y >= R.y && y <= R.y + R.h){
    const h = R.hit, dx = Math.max(h.x - x, 0, x - (h.x + h.w)), dy = Math.max(h.y - y, 0, y - (h.y + h.h)), d = dx*dx + dy*dy;
    if (d < bd){ bd = d; best = h; } }
  return best || first || null; }
