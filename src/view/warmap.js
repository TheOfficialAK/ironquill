/* The Ashfall War on the realm map, before and after (iq-m5-450): while the host gathers the companies come in by the
   roads and their tents stand outside Highmoor (view/warcamp.js is the ground itself, opened by a tap); now and then the
   dragon crosses the Cinder Reach or the north with its shadow sweeping the land below, and the deer and hares are gone
   from under it; after the war the ground lies scorched for some days with fewer tents by the day. Drawn by
   view/realmmap.js in its living layer. Read from the save only: nothing here touches the sim. */
import { HOUR, along, dayNo, pathLen, routeNodes } from '../sim/realm.js';
import { routeLine } from '../sim/roadline.js';
import { placeNode } from '../sim/company.js';
import { REGIONS } from '../sim/world.js';
import { BEAST_AT, flyOver } from './beastmap.js';
import { warBands, warSite } from './warcamp.js';

export const WARMAP = {ride: 7, max: 5, every: 170, pass: 52, near: 3, lift: 62};
const hash = (a, b) => { let h = (a*374761393 + b*668265263) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h & 1023)/1023; };
/* where the ground lies: the open meadow under Highmoor's south wall, beside the coast road */
export const warPt = () => [2264, 2030];
/* the roads they come by: a guild from its own home, the realm's companies from the great places round */
const FROM = ['c_saltmere', 'c_cinderhold', 'v_millbrook', 'c_reedmarsh'];
const PATHS = new Map();
function comeBy(g, B, i){ const R = B.kind === 'guild' && ((g.realm.rivals || {}).list || []).find(q => q.name === B.name), from = (R && R.home && placeNode(R.home)) || FROM[i % FROM.length];
  if (!PATHS.has(from)){ const near = p => { let k = 0, bd = 1e9; p.forEach((q, i) => { const d = Math.hypot(q[0] - warPt()[0], q[1] - warPt()[1]); if (d < bd){ bd = d; k = i; } }); return bd < 70 ? p.slice(0, k + 1) : null; };
    const p = routeLine(routeNodes(from, 'c_highmoor')); PATHS.set(from, near(p) || p.concat(near(routeLine(routeNodes('c_highmoor', 'v_gullhaven'))).slice(1))); } return PATHS.get(from); }
/* the bands on the road now: [{band, path, f}], the last hours of their ride (pure: tools/police/warcamp451.mjs) */
let KEPT = null;
export function warRiders(g, S){ if (!S || S.k !== 'muster') return []; if (!KEPT || KEPT.id !== S.id) KEPT = {id: S.id, L: warBands(g, S).filter(b => b.at)}; const now = g.clock || 0, out = [];
  KEPT.L.forEach((b, i) => { const left = (b.at - now)/HOUR; if (left <= 0 || left > WARMAP.ride || out.length >= WARMAP.max) return; const path = comeBy(g, b, i); if (!path) return; const L = pathLen(path), back = Math.min(L, left*62); out.push({b, path, f: 1 - back/L}); });
  return out; }
/* the dragon over the land: while the host gathers, and in the last days before it comes back. A pass every so often by
   the realm's clock (so a pause holds it still), its way across seeded: {x, y, dx, dy, k} or null (pure) */
export function dragonAt(g){ const A = g.realm && g.realm.ashfall; if (!A || A.war || !(A.ask || (A.back && A.back > dayNo(g) && A.back - dayNo(g) <= WARMAP.near))) return null;
  const t = g.clock || 0, n = Math.floor(t/WARMAP.every), k = (t - n*WARMAP.every)/WARMAP.pass; if (k > 1) return null;
  const R = REGIONS[['cinder', 'frostspine', 'cinder', 'fells'][n % 4]] || REGIONS.cinder, a = hash(n, 7)*Math.PI*2, r = Math.min(380, R.reach*.5), cx = R.at[0] + (hash(n, 3) - .5)*r*.8, cy = R.at[1] + (hash(n, 5) - .5)*r*.8, bow = (hash(n, 9) - .5)*r*.7, q = (k - .5)*2;
  const at = s => [cx + Math.cos(a)*r*s - Math.sin(a)*bow*(1 - s*s), cy + Math.sin(a)*r*s + Math.cos(a)*bow*(1 - s*s)], [x, y] = at(q), [x2, y2] = at(q + .02); return {x, y, dx: x2 - x, dy: y2 - y, k}; }

/* draws it all; o: {hit, label, lamp (x, y: a fire that shines by night), file (path, f, band), tent (x, y, v)} */
export function drawWarOnMap(c, S, g, t, vw, vh, o){ const W = warSite(g), D = dragonAt(g);
  if (W){ const [x, y] = S(...warPt());
    if (x > -70 && y > -50 && x < vw + 70 && y < vh + 60){ const here = W.k === 'muster' ? Math.min(12, 3 + (warRiders(g, W), KEPT.L.filter(b => (g.clock || 0) >= b.at).length)) : Math.max(2, 9 - W.n);
      if (W.k === 'after'){ for (let i = 0; i < 150; i++){ const k = i % 5, a = hash(i, 11)*6.283, r = Math.sqrt(hash(i, 13)), bx = [-24, 6, 40, 24, -4][k], by = [2, 9, 4, -7, -6][k], e = 2 + (i % 4); c.fillStyle = i % 7 === 0 ? '#8c8478' : i % 3 ? '#4c3c2c' : '#2c241e'; c.globalAlpha = .8; c.fillRect(Math.round(x + bx + Math.cos(a)*r*13 - e/2), Math.round(y + by + Math.sin(a)*r*5), i % 7 ? e : 1, 1); } c.globalAlpha = 1;
        if (W.n < 3) for (let i = 0; i < 5; i++){ const q = (t*.22 + i/5) % 1; c.fillStyle = 'rgba(70,64,62,.4)'; c.globalAlpha = 1 - q; c.fillRect(Math.round(x + 18 + (i % 3)*9 + Math.sin(q*5 + i)*2 + q*5), Math.round(y + 8 - q*20), 2, 2); } c.globalAlpha = 1; }
      const T = []; for (let i = 0; i < here; i++){ const a = i*2.399 + 1, r = 5 + Math.sqrt(i)*8; T.push([x + Math.cos(a)*r*1.4, y + Math.sin(a)*r*.45, i]); } T.sort((p, q) => p[1] - q[1]); for (const [px, py, i] of T) o.tent(Math.round(px), Math.round(py), i);
      for (let i = 0; i < Math.min(4, Math.ceil(here/3)); i++){ const fx = Math.round(x - 26 + i*19), fy = Math.round(y + (i % 2 ? 7 : -3)), f = Math.floor(t*7 + i*2) % 2; c.fillStyle = '#4a3a30'; c.fillRect(fx - 1, fy, 4, 1); c.fillStyle = f ? '#ffb040' : '#ff8a30'; c.fillRect(fx, fy - 2 + f, 2, 2 - f); o.lamp(fx, fy - 1); }
      for (let i = 0; i < 4; i++){ const q = (t*.3 + i/4) % 1; c.fillStyle = 'rgba(200,196,190,.32)'; c.globalAlpha = 1 - q; c.fillRect(Math.round(x - 4 + Math.sin(q*4 + i)*2 + q*3), Math.round(y - 2 - q*16), 1 + Math.round(q), 1); } c.globalAlpha = 1;
      o.label(x, y - 26, W.k === 'muster' ? 'THE HOST GATHERS' : 'THE FIELD'); o.hit(x, y, {k: 'war'}); } 
    for (const {b, path, f} of warRiders(g, W)){ const [wx, wy] = along(path, f), [px, py] = S(wx, wy); if (px > -50 && py > -40 && px < vw + 50 && py < vh + 40) o.file(path, f, b); } }
  if (D){ BEAST_AT.push([D.x, D.y]); const [x, y] = S(D.x, D.y); if (x > -120 && y > -80 && x < vw + 120 && y < vh + 150) flyOver(c, 'dragon', x, y, D, t, WARMAP.lift, Math.min(1, D.k*8, (1 - D.k)*8)); }
  return !!D; }
