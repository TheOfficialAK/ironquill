/* Grander late skills and foes (GR1 to GR4, iq-m5-308; the grandeur design D1B D2A D3A D4A D5A, signed off 17 Nov).
   Every cast, a hero's or a foe's, has a stature from 0 to 4, and stature decides what it may add, never how strong it is
   (view only: the sim's numbers are the same):
     1 a wider reach (its rings, arcs and bursts a size up), 2 a second beat (an echo after the impact that fits it),
     3 a longer scar on the ground and the room dimming round it for a moment, 4 all of it and a small shake.
   Heroes: a skill opening before level 16 is 0, from 16 to 25 or a path's level 10 skill 1, a path's level 30 skill or a
   Mastery tome 2, a path's level 60 skill or a Legendary deed 3, the Ascended 4. Foes: servants 0 (1 from Grade VI),
   lieutenants 1 (2 from Grade VI), masters 2 (3 from Grade VI), mythic masters, great beasts and giant bosses 4.
   Inside the one budget of light (view/fxbudget.js): stature adds size, beats, scars and darkness, never brightness; the
   dimming has its own small cap and is drawn on the floor, under every figure and every warning; the shake is two pixels
   at most for a quarter of a second, moves only the world, never the HUD. No reduce-motion setting (the 17 Nov decision) */
import { SKILLS, RARE } from '../sim/skills.js';
import { takeShake } from './fxbudget.js';
import { SUB_SKILLS } from '../sim/subclasses.js';

export const STAT = {reach: [1, 1.12, 1.18, 1.24, 1.3], beat: 2, scar: 3, dim: 3, shake: 4, dimCap: 1/6, dimLife: .45, shakePx: 2, shakeLife: .25, scarK: [1, 1, 1, 1.8, 2.2]};

let LEVEL = null, TIER = null;      /* read when first asked (the sim's tables may still be loading) */
function tables(){ if (LEVEL) return; LEVEL = {}; TIER = {}; for (const c in SKILLS) for (const id in SKILLS[c]) LEVEL[id] = SKILLS[c][id][1]; for (const c in RARE) for (const id in RARE[c]) TIER[id] = RARE[c][id][1]; }
/* a hero's skill's stature (by the level it opens at, a path's, or its rarity) */
export function skillStature(sid){ tables(); const t = TIER[sid]; if (t === 'A') return 4; if (t === 'L') return 3; if (t === 'M') return 2;
  const S = SUB_SKILLS[sid]; if (S){ const lv = S.row && S.row[1]; return lv >= 60 ? 3 : lv >= 30 ? 2 : 1; }
  const lv = LEVEL[sid]; return lv >= 16 ? 1 : 0; }
/* a foe's stature (by its role, the grade, and what it is) */
export function foeStature(f, run){ if (!f) return 0; const gr = (run && run.grade) || 1, six = gr >= 6;
  if (f.mythic || (f.spec && f.spec.mythic) || f.beast || f.giant || f.bspec || f.great) return 4;
  if (f.boss || f.kind === 'boss' || f.final) return six ? 3 : 2;
  if (f.lt) return six ? 2 : 1;
  return six ? 1 : 0; }

/* the room dimming round a grand cast, and the long scars: kept here as the casts land, drawn on the floor by
   view/world.js (drawGround: under every figure and every warning) */
export const MARKS = [];
export function dimAt(x, y, r, now, st){ if (st < STAT.dim) return; if (MARKS.some(m => m.kind === 'dim' && Math.hypot(m.x - x, m.y - y) < 8 && now - m.t0 < .1)) return;
  MARKS.push({kind: 'dim', x, y, r, t0: now, life: STAT.dimLife}); if (MARKS.length > 24) MARKS.shift(); }
/* never on water (the grandeur design's World Builder pass: no scorch on water) */
export const wetAt = (d, x, y) => { if (!d || !d.tiles) return false; const c = Math.round(x), r = Math.round(y); return c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[r*d.W + c] === 2; };
export function scarAt(x, y, r, now, c, st, d){ if (st < STAT.scar || wetAt(d, x, y)) return; MARKS.push({kind: 'scar', x, y, r, t0: now, life: 1.2*STAT.scarK[st], c}); if (MARKS.length > 24) MARKS.shift(); }
/* the floor's marks (kept in world cells, placed on screen by S): the dimming at most a sixth darker, fading */
export function drawMarks(g, S, now){ for (let i = MARKS.length - 1; i >= 0; i--){ const m0 = MARKS[i], q = (now - m0.t0)/m0.life; if (q >= 1 || q < 0){ MARKS.splice(i, 1); continue; }
    const [sx, sy] = S(m0.x, m0.y), m = Object.assign({}, m0, {x: sx, y: sy});
    g.save(); g.globalCompositeOperation = 'source-over';
    if (m.kind === 'dim'){ const a = STAT.dimCap*Math.sin(Math.PI*Math.min(1, q*1.4)), gr = g.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r*2.2);
      gr.addColorStop(0, `rgba(6,4,10,${a})`); gr.addColorStop(1, 'rgba(6,4,10,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(m.x, m.y, m.r*2.2, m.r*1.1, 0, 0, Math.PI*2); g.fill(); }
    else { const a = .32*(1 - q); g.fillStyle = `rgba(${m.c || '30,20,16'},${a})`; g.beginPath(); g.ellipse(m.x, m.y, m.r*(1 + q*.3), m.r*.45*(1 + q*.3), 0, 0, Math.PI*2); g.fill(); }
    g.restore(); } }
/* the small shake: two pixels at most, a quarter of a second, the world only (view/world.js reads shakeNow) */
export const SHAKE = {until: 0, amp: 0};
export function shakeAt(now, st){ if (st < STAT.shake) return; kickShake(now, STAT.shakePx, STAT.shakeLife); }
/* a shake asked of the one budget (view/fxbudget.js takeShake, iq-m5-342) */
export function kickShake(now, px, life){ const a = takeShake(now, px); if (!a) return false; SHAKE.until = Math.max(SHAKE.until, now + life); SHAKE.amp = a; return true; }
export function shakeNow(now){ if (now >= SHAKE.until) return [0, 0]; const k = (SHAKE.until - now)/STAT.shakeLife; return [Math.round(Math.sin(now*91)*SHAKE.amp*k), Math.round(Math.cos(now*77)*SHAKE.amp*k*.5)]; }
/* the second beat: an after-shock ring and motes settling at the impact (no light: a ring of the cast's colour) */
export function echoBeat(g, x, y, r, c, q){ if (q <= 0 || q >= 1) return; const a = .55*(1 - q), rr = r*(.6 + q*.9);
  g.save(); g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, rr, rr*.48, 0, 0, Math.PI*2); g.stroke();
  g.strokeStyle = `rgba(${c},${a*.5})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, rr*.7, rr*.34, 0, 0, Math.PI*2); g.stroke();
  for (let i = 0; i < 6; i++){ const an = i/6*Math.PI*2 + q, d = rr*.8; g.fillStyle = `rgba(${c},${a})`; g.fillRect(Math.round(x + Math.cos(an)*d), Math.round(y + Math.sin(an)*d*.48 - 6*(1 - q)), 1, 1); }
  g.restore(); }
