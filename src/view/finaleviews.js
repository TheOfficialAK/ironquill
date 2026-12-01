/* The finale's beats drawn on the game's own views (R10; the user, 1 Dec: "id rather have pixel art than this", no
   modelled or rendered scene anywhere in the finale): main.js hands the finale two hooks (FV.views): the realm map drawn
   at a camera and zoom, and the Guild Quarter drawn at a room, a zoom and an hour. Each beat here is one of those views
   with what the moment adds laid over it in pixels: the beacons lit town by town as the map glides from the Ashgate to
   the hall; the spire rising out of the Ashgate and its roots cracking the ground violet; the Quarter at dawn; the
   founders at the high table at night; and the five marks, each shown where it was won. View only. */
import { PLACES } from '../sim/world.js';
import { placePt } from '../sim/company.js';
import { HALL, siteById } from '../sim/realm.js';
import { art as spireArt } from './towermap.js';

const ASHGATE = [794, 2160];
const R = (a, b) => { const v = Math.sin(a*127.1 + b*311.7)*43758.5453; return v - Math.floor(v); };
const lerp = (a, b, k) => a + (b - a)*k, ease = k => k*k*(3 - 2*k);
/* where each mark was won, and which view shows it */
const MARK_VIEW = {rank: {hall: 'great', z: .5, hour: 15}, ash: {realm: 'ash', z: 3.4}, top: {realm: 'hall', z: 3}, boss: {realm: 'highmoor', z: 3.2},
  bestiary: {hall: 'archive', z: 2.2, hour: 14}, houses: {realm: 'highmoor', z: 2}, hall: {hall: 'great', z: .5, hour: 7}, relics: {hall: 'vault', z: 2, hour: 20},
  regions: {realm: 'hall', z: 1}, cult: {realm: 'ashencourt', z: 3}, legend: {hall: 'great', z: 2.4, hour: 19}};
const ptOf = id => id === 'hall' ? [HALL.x, HALL.y] : siteById(id) ? [siteById(id).x, siteById(id).y] : placePt(id);
/* a view laid on the screen: the world canvas at its scale */
function blit(ctx, dev, v){ ctx.imageSmoothingEnabled = false; ctx.drawImage(v.c, 0, 0, v.c.width*v.s, v.c.height*v.s); }
/* a small flame in pixels, flickering by its own clock */
function flame(g, x, y, t, s){ const f = Math.floor(t*10 + x) % 3, C = ['#fff2b0', '#ffc24a', '#ff7a2a', '#b83a1a'];
  const rows = [[0, 1, 3], [1, 2, 2], [2, 3, 1], [3, 3 + (f === 1 ? 1 : 0), 0]]; for (const [dy, w, k] of rows) { g.fillStyle = C[k]; g.fillRect(Math.round(x - w*s/2), Math.round(y - (4 - dy)*s - (f === 2 ? s : 0)), Math.max(1, Math.round(w*s)), s); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 + .1*f; const G = g.createRadialGradient(x, y - 2*s, 0, x, y - 2*s, 14*s); G.addColorStop(0, 'rgba(255,170,60,.9)'); G.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = G; g.fillRect(x - 14*s, y - 16*s, 28*s, 28*s); g.restore(); }
/* a mark: its view, a slow push in */
export function markBeat(ctx, dev, V, kind, bt){ const M = MARK_VIEW[kind] || MARK_VIEW.rank, k = Math.min(1, bt/2.4), z = M.z*(1 + .06*k);
  const v = M.hall ? V.hall(M.hall, z, bt, M.hour) : V.realm(ptOf(M.realm), z, bt); blit(ctx, dev, v); }
/* the realm lights its beacons: the map glides from the Ashgate to the hall at dusk, each town's beacon lit as it passes */
export function beaconsBeat(ctx, dev, V, bt){ const k = ease(Math.min(1, bt/11)), cam = [lerp(ASHGATE[0], HALL.x, k), lerp(ASHGATE[1], HALL.y, k)], v = V.realm(cam, 1.6, bt), g = v.c.getContext('2d'), S = v.S; if (!S){ blit(ctx, dev, v); return; }
  const lit = PLACES.filter(p => !p.dyn).map(p => [p, placePt(p.id)]).filter(([, q]) => q).map(([p, q]) => [p, q, Math.hypot(q[0] - ASHGATE[0], q[1] - ASHGATE[1])]);
  const far = Math.max(1, Math.hypot(HALL.x - ASHGATE[0], HALL.y - ASHGATE[1]))*1.2;
  for (const [p, q, d] of lit){ if (d/far > bt/9) continue; const [x, y] = S(q[0], q[1]); if (x < -20 || y < -20 || x > v.c.width + 20 || y > v.c.height + 20) continue; flame(g, x, y - 8, bt + R(p.id.length, 1)*3, 1); }
  { const [x, y] = S(HALL.x, HALL.y); if (bt > 9.5) flame(g, x, y - 12, bt, 2); }
  blit(ctx, dev, v); }
/* the Unending rises: the map at the Ashgate, the ground shaking, the spire pushing up out of it, then its roots cracking the ground violet */
export function riseBeat(ctx, dev, V, bt){ const z = 3, shake = bt > 1 && bt < 7 ? Math.round(Math.sin(bt*55)*2*(1 - Math.abs(bt - 4)/3)) : 0, v = V.realm([ASHGATE[0], ASHGATE[1] - 10], z, bt), g = v.c.getContext('2d'), S = v.S, A = spireArt();
  if (S && A){ const [x, y] = S(ASHGATE[0], ASHGATE[1]), up = ease(Math.min(1, Math.max(0, (bt - 1.5)/5))), h = Math.round(A.height*up);
    if (h > 0){ const K = 2, hw = A.width*K/2;      /* drawn twice its art's size so it towers over the Ashgate, a violet glow behind it */
      g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createRadialGradient(x, y - h*K*.5, 0, x, y - h*K*.5, h*K*.7); G.addColorStop(0, `rgba(150,100,230,${(.35*up).toFixed(3)})`); G.addColorStop(1, 'rgba(120,80,200,0)'); g.fillStyle = G; g.fillRect(x - h*K, y - h*K*1.2, h*K*2, h*K*1.4); g.restore();
      g.imageSmoothingEnabled = false; g.drawImage(A, 0, A.height - h, A.width, h, Math.round(x - hw), Math.round(y - h*K + 3), A.width*K, h*K); }
    for (let i = 0; i < 40; i++){ const a = R(i, 2)*6.28, d = (bt - 1.5)*(6 + R(i, 3)*10), py = y + Math.sin(a)*d*.4 - R(i, 4)*(bt - 1.5)*3; if (bt < 1.5 || bt > 8) continue; g.globalAlpha = Math.max(0, 1 - (bt - 1.5)/6.5)*.8; g.fillStyle = i % 3 ? '#8a8090' : '#5c5664'; g.fillRect(Math.round(x + Math.cos(a)*d), Math.round(py), 1 + (i % 2), 1); }
    g.globalAlpha = 1; const rk = ease(Math.min(1, Math.max(0, (bt - 6.5)/4)));      // the roots: violet cracks spreading out over the ground from its foot
    for (let i = 0; i < 9; i++){ let cx = x, cy = y + 2; const a0 = R(i, 7)*6.28, n = Math.round(rk*(14 + R(i, 8)*18)); for (let s = 0; s < n; s++){ cx += Math.cos(a0 + Math.sin(s*.7 + i)*.6)*1.6; cy += Math.sin(a0 + Math.sin(s*.7 + i)*.6)*.8; g.fillStyle = s % 4 ? '#8a5ed8' : '#e0c8ff'; g.fillRect(Math.round(cx), Math.round(cy), 1, 1); } } }
  ctx.save(); ctx.translate(0, shake); blit(ctx, dev, v); ctx.restore(); }
/* the Quarter at dawn: the household up, the square, the guild's banner over the great hall */
export function quarterBeat(ctx, dev, V, bt){ const v = V.hall('great', .55 + .05*Math.min(1, bt/10), bt, 6.4); blit(ctx, dev, v); }
/* the founders at the high table at dinner (the Quarter's own dinner hour, view/quarterday.js) */
export function tableBeat(ctx, dev, V, bt){ const v = V.hall('great', 2.4, bt, 19); blit(ctx, dev, v); }
