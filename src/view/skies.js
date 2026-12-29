/* Skies worth stopping for (the owner, 28 Dec: "an eclipse or falling stars that make everyone stop and look up"):
     - an eclipse, some seven a year, never on a date anybody could count to: the light goes thin and silver, ripples of
       shade run over the ground, then the day goes out for the better part of a minute with a sunset all round the edge;
     - stars that fall: one now and then on any clear night, and on a few nights a year, more in Reaping and Frostmoot, a
       shower of them, all from one quarter of the sky;
     - the northern lights over the far north's towns and camps, as the realm map has had them.
   When is worked out from the realm's seed and the clock alone, so every screen, the map and the people agree; nothing is
   kept in the save, nothing is gained or lost by it, and time away passes over it. People out of doors stop, look up, shade
   their eyes and point, each in their own time; whoever is at rest indoors at the hall comes out. View only.
   skyOf(g).k names what is on now, for a camera to find; skyAhead(g, kind) when the next is. */
import { seasonAt } from '../sim/calendar.js';
const DAY = 1800, HOUR = DAY/24;
/* every: one eclipse in each such run of days; hours: when it may begin; len: hours from first bite to last; total: the share
   of that the sun is wholly gone; shower: the night's hours, how likely by month, how many a second at its height; lone: how
   many a second on an ordinary clear night */
export const SKIES = {every: 48, hours: [9.5, 14.2], len: 2, total: .17, night: [20.4, 27.5], shower: [.3, .5, .3, .3, .5, 1, .4, .3, .4, 1, .6, .4], rate: .55, lone: .011, life: [.7, 1.2], out: 8, eyes: [5, 15], again: [4, 14]};
const hsh = (a, b, c) => { let h = (a | 0)*374761393 + (b | 0)*668265263 + (c | 0)*2147483647; h = (h ^ (h >>> 13))*1274126177; h = h ^ (h >>> 16); return (h >>> 0)/4294967296; };
const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v*v*(3 - 2*v); }, seedOf = g => ((g && g.realm && g.realm.seed) | 0) + 77;
/* the eclipse of the run of days that day d (from 0) is in: when it begins, in clock seconds */
const eclipseIn = (s, b) => (b*SKIES.every + 3 + Math.floor(hsh(b, s, 1)*(SKIES.every - 8)))*DAY + (SKIES.hours[0] + hsh(b, s, 2)*(SKIES.hours[1] - SKIES.hours[0]))*HOUR;
/* the night a month's shower falls on (its evening's day, from 0), or -1; two nights, the second the weaker */
function showerOf(s, d){ const M = Math.floor(d/28), q = SKIES.shower[(seasonAt(d + 1).month)]; if (hsh(M, s, 3) >= q) return 0; const n = d - (M*28 + 3 + Math.floor(hsh(M, s, 4)*20)); return n === 0 ? .6 + .4*q : n === 1 ? .35 : 0; }
let KEEP = null;
/* what the sky is doing at clock: k null, 'eclipse' or 'stars'; part how much of the sun is covered, dark how much of the
   day's light is gone, total 0 to 1 while it is wholly gone, side which way they look; stars how many fall a second */
export function skyOf(g, clock = (g && g.clock) || 0){ const s = seedOf(g); if (KEEP && KEEP.c === clock && KEEP.s === s) return KEEP;
  const o = {c: clock, s, k: null, part: 0, dark: 0, total: 0, u: 0, stars: 0, side: 1}, day = Math.floor(clock/DAY), h = (clock - day*DAY)/HOUR;
  const at = eclipseIn(s, Math.floor(day/SKIES.every)), u = (clock - at)/(SKIES.len*HOUR)*2 - 1;
  if (u > -1 && u < 1){ const T = SKIES.total; o.k = 'eclipse'; o.u = u; o.part = clamp((1 - Math.abs(u))/(1 - T)); o.dark = Math.pow(o.part, 3)*.62 + .38*ease((o.part - .78)/.22); o.total = ease((T + .02 - Math.abs(u))/.03); o.side = h < 12 ? 1 : -1; }
  const nh = h < 12 ? h + 24 : h, nd = h < 12 ? day - 1 : day, [a, b] = SKIES.night;
  if (nd >= 0 && nh > a - .4 && nh < b){ const up = Math.min(ease((nh - a + .4)/.8), ease((b - nh)/1.5)), n = showerOf(s, nd); o.stars = up*(SKIES.lone + SKIES.rate*n); if (n && up > .15) o.k = 'stars'; o.side = hsh(nd, s, 5) < .5 ? 1 : -1; }
  return KEEP = o; }
/* when the next one of a kind begins after the clock (tools, the checks, whoever says what is coming) */
export function skyAhead(g, kind, from = (g && g.clock) || 0){ const s = seedOf(g);
  if (kind === 'eclipse'){ for (let b = Math.floor(from/DAY/SKIES.every); ; b++){ const at = eclipseIn(s, b); if (at > from) return at; } }
  for (let d = Math.floor(from/DAY), i = 0; i < 700; i++, d++) if (showerOf(s, d) > .5){ const at = d*DAY + SKIES.night[0]*HOUR; if (at > from) return at; } return null; }
/* how strongly the northern lights show where a point of the map lies: clear winter nights, from the far side of the
   Frostspine on (the realm map's own months) */
export const northK = (y, month, hr, cloud) => (month >= 8 || month <= 1 ? 1 : 0)*clamp((-y - 60)/300)*clamp(1 - (cloud || 0)*1.4)*(hr >= 20 ? ease((hr - 20)/2) : hr < 5 ? ease((5 - hr)/1.5) : 0);
/* what there is to say of the sky now: the eclipse or the stars as they are, 'dark' for the rest of an eclipse's day, 'fell'
   the morning after a shower */
export function skyNews(g){ const c = (g && g.clock) || 0, o = skyOf(g, c); if (o.k) return o.k; const at = eclipseIn(o.s, Math.floor(c/DAY/SKIES.every)); if (c > at && c - at < DAY*.6) return 'dark'; const h = (c % DAY)/HOUR; return h > 6 && h < 15 && c > DAY && showerOf(o.s, Math.floor(c/DAY) - 1) ? 'fell' : null; }
/* the word the header has for it, with its tip (view/tips.js weather:<k>), or null; W the eased weather */
export const skyKey = (g, W) => { const o = skyOf(g); return o.k === 'eclipse' && o.part > .08 ? 'eclipse' : W && W.aur > .25 ? 'lights' : o.k === 'stars' && !(W && W.cloud > .6) ? 'stars' : null; };
export const SKY_WORD = {eclipse: 'Eclipse', stars: 'Falling stars', lights: 'Northern lights'};
/* a view's light with the sky's own in it: [r, g, b] thinned to silver, then a deep blue dusk; a green breath by night */
export function skyTint(c, wx){ const e = wx && wx.ecl || 0, n = wx && wx.aur || 0; if (!e && !n) return c; const q = Math.min(1, e*1.05), m = (c[0] + c[1] + c[2])/3, v = Math.min(1, e*2)*.5*(1 - q);
  return [c[0] + (m - c[0])*v + (46 - c[0])*q, c[1] + (m - c[1])*v + (48 - c[1])*q + 16*n, c[2] + (m + 6 - c[2])*v + (92 - c[2])*q + 8*n]; }

/* ---- drawn ---- */
export const SEEN = {at: -1e9, big: false, n: 0};      /* the last star that fell on a screen, for the people under it */
let FALL = [], next = null, was = null;
const spark = (g, x, y, w, h, a, c) => { g.globalAlpha = clamp(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
/* the stars falling now, M.stars a second: each a bright head on a thinning tail, from one quarter of the sky */
export function drawStars(g, M, W, H, now, indoor){ if (was == null || now < was || now - was > 2){ FALL = []; next = null; } was = now; const rate = (M.stars || 0)*clamp(1 - (M.cloud || 0)*1.5);
  if (rate > .001){ if (next == null) next = now - Math.log(1 - Math.random())/rate; if (next > now + 3/rate) next = now + Math.random()/rate;
    if (now >= next){ next = now - Math.log(1 - Math.random())/rate; const big = Math.random() < .16, dir = M.side < 0 ? 1 : -1, an = .5 + Math.random()*.34, L = (big ? 1.05 : .5 + Math.random()*.35)*W;
      FALL.push({x: W*(dir > 0 ? -.05 + Math.random()*.75 : .3 + Math.random()*.75), y: H*(.03 + Math.random()*.42), dx: Math.cos(an)*dir, dy: Math.sin(an), L, t0: now, life: SKIES.life[0] + Math.random()*(SKIES.life[1] - SKIES.life[0]) + (big ? .35 : 0), big}); if (FALL.length > 5) FALL.shift(); SEEN.at = now; SEEN.big = big; SEEN.n++; } }
  else next = null;
  for (const f of FALL){ const u = (now - f.t0)/f.life; if (u >= 1.45) continue; const hd = Math.min(1, u*(1.25 - .25*u)), tl = Math.max(0, u*1.3 - .8), n = Math.round(f.L*Math.max(0, hd - tl)/2), fade = clamp((1.45 - u)/.5);
    if (f.big && u < 1)spark(g, 0, 0, W, H, .13*Math.sin(Math.PI*u), 'rgb(170,200,255)');      /* (its passing lights the ground a moment) */
    for (let i = 0; i <= n; i++){ const k = n ? i/n : 1, p = (tl + (hd - tl)*k)*f.L, x = f.x + f.dx*p, y = f.y + f.dy*p; if (indoor && indoor(x, y)) continue; const w = f.big ? k > .8 ? 4 : k > .4 ? 3 : 2 : k > .7 ? 3 : 2;
      spark(g, x, y, w, w, fade*k*.95, k > .8 ? 'rgb(255,255,246)' : k > .45 ? 'rgb(206,226,255)' : 'rgb(132,166,240)'); if (k > .6) spark(g, x - 1, y - 1, w + 2, w + 2, fade*(k - .6)*.9, 'rgb(150,190,255)'); }
    if (u < 1.02){ const x = f.x + f.dx*hd*f.L, y = f.y + f.dy*hd*f.L, r = f.big ? 8 : 5; if (!(indoor && indoor(x, y))){ spark(g, x - r, y, r*2 + 2, 2, .55, 'rgb(220,236,255)'); spark(g, x, y - r, 2, r*2 + 2, .55, 'rgb(220,236,255)'); spark(g, x - 2, y - 2, 4, 4, .3, 'rgb(190,215,255)'); spark(g, x - 1, y - 1, 4, 4, .95, 'rgb(255,255,250)'); } } } g.globalAlpha = 1; }
/* curtains of green, teal and rose rippling slowly over the land, under the clouds; lk how strong (first on the realm map,
   M6.7, iq-m5-352) */
const COLS = ['rgb(96,232,160)', 'rgb(80,210,210)', 'rgb(214,120,196)'];
export function drawNorth(c, vw, vh, t, lk, indoor){ if (!(lk > .05)) return; const sc = Math.max(1, Math.round(vh/440));
  for (let k = 0; k < 3; k++){ const base = vh*(.1 + k*.07), amp = 18 + k*6, ph = t*.12*(1 + k*.3) + k*2.1; c.fillStyle = COLS[k];
    for (let x = 0; x < vw; x += 2*sc){ const w = Math.sin(x/(110 + k*30) + ph) + .5*Math.sin(x/47 - ph*1.7), yy = Math.round(base + w*amp), hh = Math.round((40 + 30*Math.sin(x/70 + ph*.8 + k))*sc), pulse = .55 + .45*Math.sin(x/160 - ph*2.3);
      if (hh <= 2) continue; if (indoor){ const n = 9, st = Math.ceil(hh*2.6/n), top = Math.round(yy + k*vh*.2); for (let j = 0; j < n; j++) if (!indoor(x, top + j*st)){ c.globalAlpha = lk*.27*pulse*Math.sin(Math.PI*(j + .5)/n); c.fillRect(x, top + j*st, 2*sc, st); } continue; }      /* (over a street, what falls on the snow and the roofs: soft both ways, no hem) */
      c.globalAlpha = lk*.21*pulse; c.fillRect(x, yy, 2*sc, hh); c.globalAlpha = lk*.36*pulse; c.fillRect(x, yy + hh - 3*sc, 2*sc, 3*sc); } }
  c.globalAlpha = 1; }
/* the eclipse over a scene: ripples of shade over the ground as the last of the sun goes and as it comes back, and while it
   is gone a sunset's glow all round the edge of the land. (x0, y0) where the ground lies on the screen */
export function drawEclipse(g, M, W, H, x0, y0, now, indoor){ const e = M.part || 0, T = M.total || 0, rip = ease((e - .8)/.14)*(1 - T);
  if (rip > .02){ g.lineWidth = 3; const P = 26, ph = now*15; for (let n = 0; n < (W + H*2)/P + 3; n++){ const off = (((n*P + ph + x0 + y0*2) % (W + H*2 + P*2)) + W + H*2 + P*2) % (W + H*2 + P*2) - P; g.strokeStyle = `rgba(16,18,44,${(rip*(n % 3 ? .1 : .17)).toFixed(3)})`; g.beginPath(); let pen = false;
      for (let y = -4; y <= H + 12; y += 12){ const x = off - y*2 + 5*Math.sin(y*.05 + n*1.9 + now*1.1) + 3*Math.sin(y*.13 - n); if (x < -20 || x > W + 20 || indoor && indoor(x, y)){ pen = false; continue; } if (pen) g.lineTo(x, y); else g.moveTo(x, y); pen = true; } g.stroke(); } }
  if (T > .01){ const R = Math.hypot(W, H)/2, gr = g.createRadialGradient(W/2, H*.52, R*.5, W/2, H*.52, R*1.02); if (!gr) return; gr.addColorStop(0, 'rgba(255,150,80,0)'); gr.addColorStop(.55, `rgba(238,122,84,${(.13*T).toFixed(3)})`); gr.addColorStop(1, `rgba(255,170,92,${(.34*T).toFixed(3)})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); } }
/* and from high up, on the realm map: the land in a thin light, and the round shadow itself going over it from the west,
   over the Company (at) as the sun is gone; S the map's own way from a place to the screen */
export function drawShadow(c, o, vw, vh, S, at){ if (o.k !== 'eclipse') return; c.fillStyle = `rgba(14,16,40,${(.2*o.part + .12*o.dark).toFixed(3)})`; c.fillRect(0, 0, vw, vh);
  const [x, y] = S(at[0] + o.u*2300, at[1] + o.u*420), R = 290, F = .6; if (x < -R || x > vw + R || y < -R || y > vh + R) return; const gr = c.createRadialGradient(x, y/F, R*.2, x, y/F, R); if (!gr) return;
  gr.addColorStop(0, 'rgba(6,6,24,.8)'); gr.addColorStop(.55, 'rgba(6,6,24,.7)'); gr.addColorStop(.8, 'rgba(30,16,36,.34)'); gr.addColorStop(1, 'rgba(60,30,40,0)'); c.save(); c.scale(1, F); c.fillStyle = gr; c.fillRect(0, 0, vw, Math.ceil(vh/F)); c.restore(); }

/* ---- the people under it ---- */
const rnd = ([a, b]) => a + Math.random()*(b - a);
const outside = (S, w) => { const d = S.d && S.d.tiles ? S.d : S.L && S.L.d; return !d || !d.sky || !!d.sky[Math.floor(w.y)*d.W + Math.floor(w.x)]; };
const able = w => !!w.anim && !w.animal && !w.cart && !w.leave && !w.leaving && !w.away && !w.inTent && !w.lying && !w.downed && !w.upstairs && !w.dead && !w.glide && !w.cast && !w.loftMove && !w.seatGo && !w.hugN && !w.climbing && !(w.anim.atk > 0) && !(w.job && (w.job.mis || w.job.act === 'sleep' || w.job.meal && !w.seated));
/* w looks up for t seconds: stood still where they are, whatever they were about waiting for it */
export function gazeOn(w, k, t, side){ w.gaze = {k, t, n: 0, side: Math.random() < .88 ? side : -side}; w.feltN = null; w.anim.lone = null; }
export const gazing = w => !!w.gaze;
/* what each does with their eyes on it, by turns: a hand up against what light there is, a finger after a star, a look at
   whoever is by them, to see that they see it too */
const TURN = {eclipse: ['shade', 'gaze', 'shade', 'aloft', 'gaze'], total: ['gaze', 'gaze', 'aloft'], stars: ['gaze', 'aloft', 'gaze', 'gaze'], lights: ['gaze', 'gaze', 'aloft']};
const armed = w => !!(w.carryDraw || w.gear && w.gear.weapon && !w.armsOff);
/* once a frame for a map's people: M the eased weather, night whether it is late. Whoever begins, begins in their own time */
export function gazeStep(S, dt, ws, M, g, say){ const o = skyOf(g), k = o.k === 'eclipse' && o.part > .12 ? 'eclipse' : M.aur > .25 ? 'lights' : o.stars > 0 && !(M.cloud > .6) && !(M.rain > .1) ? 'stars' : null, now = SEEN.at, fell = now !== S.skyAt; S.skyAt = now;
  const lone = k === 'stars' && o.k !== 'stars', pull = !k || S.sg || M.storm > .3 ? 0 : k === 'eclipse' ? (.05 + .5*o.dark + .9*o.total)*(1 - .5*(M.cloud || 0)) : k === 'lights' ? .05 : 0;
  for (const w of ws){ const z = w.gaze; if (z){ if (!k || !able(w) || !outside(S, w) || (z.t -= dt) <= 0 && !(z.k === 'eclipse' && o.total > .3)){ w.gaze = null; w.anim.felt = null; w.gazeT = rnd(SKIES.again)*(k === 'lights' || lone ? 3 : 1); continue; }
      if ((z.n -= dt) <= 0){ z.n = 1.6 + Math.random()*3; let p = TURN[z.k === 'eclipse' && o.total > .5 ? 'total' : z.k]; p = p[Math.floor(Math.random()*p.length)]; if (p !== 'gaze' && (w.seated || armed(w))) p = 'gaze'; z.p = w.seated ? p + 'sit' : p; } w.anim.felt = z.p; if (!w.seated) w.facing = z.side; continue; }
    if (!pull && !(fell && k === 'stars')) continue; if (w.gazeT > 0 && !(o.total > .3)){ w.gazeT -= dt; continue; } if (!able(w) || !outside(S, w)) continue;
    if (k === 'stars' ? Math.random() < (SEEN.big ? .8 : lone ? .35 : .5) : Math.random() < pull*dt) gazeOn(w, k, rnd(SKIES.eyes)*(lone ? .4 : 1), o.side); else continue; if (say && Math.random() < .3) say(w, k === 'eclipse' && o.total > .5 ? 'total' : k); }
  if (S.roomAt && S.spot && S.route) comeOut(S, k === 'eclipse' ? o.dark > .02 && o.u < 0 && 'eclipse' : k === 'stars' && !lone && 'stars', o); }
/* at the hall: whoever is at their own time indoors as it begins comes out to the court to see, a few at a time */
function comeOut(m, k, o){ if (!k){ m.skyOut = 0; return; } if (m.skyOut >= SKIES.out || (m.skyT = (m.skyT || 0) - 1) > 0) return; m.skyT = 30 + Math.random()*90;
  const L = [...m.walkers.values()].filter(w => able(w) && !w.seated && w.job && w.job.phase === 'free' && !w.job.sky && !w.path?.length && !outside(m, w)); if (!L.length) return; const w = L[Math.floor(Math.random()*L.length)], at = m.spot('court'), way = at && m.route(w, at[0], at[1]); if (!way || !way.length) return;
  w.path = way; w.wait = 0; w.t = 0; w.feltN = null; m.skyOut = (m.skyOut || 0) + 1;
  w.job = {act: 'use', pose: 'gaze', dur: k === 'eclipse' ? Math.max(20, (1 - o.u)*SKIES.len*HOUR*.4) : 40 + Math.random()*60, phase: 'free', sky: k, spot: {at}, go: at, words: k === 'eclipse' ? 'Out in the court, watching the eclipse.' : 'Out in the court, watching the stars fall.'}; }
export const gazeWords = w => w.gaze ? {eclipse: 'Stopped to watch the eclipse.', stars: 'Watching the stars fall.', lights: 'Watching the northern lights.'}[w.gaze.k] : null;
