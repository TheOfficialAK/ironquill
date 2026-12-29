/* Every skill's cast, drawn (iq-m5-098; the user, 3 Nov: "so every skill is flashier and more realistically or mythically
   accurate. ensure no visual bugs and its clear when its a positive skill meant for friendlies like buffs or heals").
   Built from layers (view/spellbook.js SPELLS names them for each skill), in the World Builder's language
   (.claude/skills/pixel-world-design): each element's hue-shifted ramp, light as emissive ('lighter') after the dark, dark
   things (smoke, earth, shadow) laid as paint, particles with weight and drift on their own clocks, whole pixels.
   A cast plays in beats: the gather (the element drawn to the hand), the release (the delivery: a sweep, a missile, a beam,
   a fall from the sky, a pillar, a ring), the impact (a burst in the element, a mark on a foe, a blessing on a friend), and
   what lingers (a scar on the ground by the element, fading). Grandeur grows with the skill's rank (1 to 5) and with
   rarity (Mastery, Legendary, Ascended: a rune circle, more and bigger of everything), never with brightness: every glow
   is capped, there is no white-out, the soft whole-view flash is reserved for the Ascended and kept faint.
   The sides (spellbook.js): a FRIEND cast rises in gold (rings under the friends' feet, chevrons climbing, a badge and a
   word over each); a HARM cast comes down or in, in its element (jagged impact stars, a mark with chevrons pointing down);
   anyone not of the Company casting good on their own side draws THEIRS, crimson and sickly violet with a barbed badge.
   Nothing outlives its caster: a fallen or vanished caster takes its cast with it, and a cast's lingering ends with the
   fight. Cosmetic only: particles come from the cast's own seed, never the run's random stream. */
import { FORM_SKILLS } from '../sim/pathforms.js';
import { skillStature, STAT, dimAt, scarAt, shakeAt, echoBeat } from './stature.js';      // grander late skills (GR, iq-m5-308)
import { Q, denseK, sparks } from './quality.js';
import { SPELLS, ELEM, SIDE_COL, BADGE, WORD, STAT_WORD, sideOfKind, enemyOf } from './spellbook.js';
import { grand as grandCast, grandLights, grandLife } from './grandfx.js';      // the great casts: Mastery, Legendary, Ascended as events in their element (view/grandfx.js)
import { takeFlash, takeGlow } from './fxbudget.js';      // one budget of added light a frame (iq-m5-116)
import { RARE, skillOf } from '../sim/skills.js';
import { bigSkill } from '../sim/tactics.js';
import { squadOf } from '../sim/captains.js';
import { squadRaid } from './floatnums.js';
const TAU = Math.PI*2, r0 = Math.round;
/* caps (the policing reads them): particles a layer, the whole-view flash, a single glow's strength, casts at full glow */
export const FXCAP = {parts: 40, flash: .04, glow: .5, live: 3, sprites: true, onlyLayers: false};      // (onlyLayers: the checks draw a skill's own layers alone, without the beats every cast shares, tools/police/skillanim137.mjs)
const partCap = () => Math.round(Math.min(FXCAP.parts, sparks())*denseK());      // (denser on the chip: view/quality.js DENSE)      // a cast's sparks and motes: fewer under the battery saver (view/quality.js, iq-m5-287)
/* what was drawn, for the policing (tools/police/skillfx98.mjs): calls of the friend, harm and theirs languages, by layer */
export const FXSTAT = {friend: 0, harm: 0, theirs: 0, layers: {}, on: false};
const TIER = {}; for (const cls in RARE) for (const id in RARE[cls]) TIER[id] = RARE[cls][id][1]; for (const id in FORM_SKILLS) TIER[id] = 'F';      // a higher form's skill: the rune circle as a rare skill's, its own sigil on top (iq-m5-319)
const RC = new Map();      // colour strings, made once (alpha in 64ths: a frame builds thousands)
const rgba = (c, a) => { const q = Math.round(Math.max(0, Math.min(1, a))*64), key = c + '|' + q; let v = RC.get(key); if (!v){ v = `rgba(${c},${(q/64).toFixed(3)})`; if (RC.size > 4000) RC.clear(); RC.set(key, v); } return v; };
const clamp = k => Math.max(0, Math.min(1, k)), ease = k => 1 - (1 - k)*(1 - k), bell = k => Math.sin(clamp(k)*Math.PI), easeIn = k => k*k;
function rand(seed){ let s = (seed*2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; }
let DIM = 1;      // several casts at once share the light (no stacking into white)

/* ------------------------------------------------------------------ the glow: a cached soft sprite, capped */
const GC = new Map();
function glowCv(c){ if (typeof document === 'undefined' || !FXCAP.sprites) return null; let cv = GC.get(c);
  if (!cv){ cv = document.createElement('canvas'); cv.width = cv.height = 48; const x = cv.getContext('2d'), gr = x.createRadialGradient(24, 24, 0, 24, 24, 24);
    gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(.3, `rgba(${c},.5)`); gr.addColorStop(.65, `rgba(${c},.14)`); gr.addColorStop(1, `rgba(${c},0)`); x.fillStyle = gr; x.fillRect(0, 0, 48, 48);
    if (GC.size > 160) GC.clear(); GC.set(c, cv); }
  return cv; }
export function glow(g, x, y, r, c, a){ a = takeGlow(r, Math.min(a*DIM, FXCAP.glow)); if (!(a > .004) || !(r > .5)) return; const cv = glowCv(c), op = g.globalCompositeOperation; if (op !== 'lighter') g.globalCompositeOperation = 'lighter';
  if (cv){ const ga = g.globalAlpha; g.globalAlpha = ga*a; g.drawImage(cv, x - r, y - r, r*2, r*2); g.globalAlpha = ga; }
  else { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); }
  if (op !== 'lighter') g.globalCompositeOperation = op; }
/* a column of light, fading upwards: a cached strip in the colour, laid in 'lighter' (cheaper than a gradient a frame) */
const CC = new Map();
function column(g, x, y0, w, h, c, a){ if (!(a > .004) || w < .5 || h < 1) return; a = Math.min(a*DIM, FXCAP.glow); let cv = typeof document === 'undefined' ? null : CC.get(c);
  if (!cv && typeof document !== 'undefined'){ cv = document.createElement('canvas'); cv.width = 1; cv.height = 64; const x2 = cv.getContext('2d'), gr = x2.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(.5, `rgba(${c},.7)`); gr.addColorStop(1, `rgba(${c},1)`); x2.fillStyle = gr; x2.fillRect(0, 0, 1, 64); if (CC.size > 120) CC.clear(); CC.set(c, cv); }
  const op = g.globalCompositeOperation; if (op !== 'lighter') g.globalCompositeOperation = 'lighter';
  if (cv){ const ga = g.globalAlpha; g.globalAlpha = ga*a; g.drawImage(cv, r0(x - w/2), y0, Math.max(1, r0(w)), h); g.globalAlpha = ga; }
  else { const gr = g.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(1, rgba(c, a)); g.fillStyle = gr; g.fillRect(r0(x - w/2), y0, Math.max(1, r0(w)), h); }
  if (op !== 'lighter') g.globalCompositeOperation = op; }
/* the whole view, faintly (Ascended only, and the greatest falls) */
function flash(g, c, a){ a = takeFlash(Math.min(a, FXCAP.flash)*DIM); if (a <= .002) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(c, a); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
const add = g => { if (g.globalCompositeOperation !== 'lighter') g.globalCompositeOperation = 'lighter'; }, paint = g => { if (g.globalCompositeOperation !== 'source-over') g.globalCompositeOperation = 'source-over'; };      // (a state change only when it changes)
const px = (g, x, y, w, h, c, a) => { g.fillStyle = rgba(c, a); g.fillRect(r0(x), r0(y), w, h); };
function line(g, x0, y0, x1, y1, c, a, w){ g.strokeStyle = rgba(c, a); g.lineWidth = w || 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
function ell(g, x, y, rx, ry, c, a, w, fill){ g.beginPath(); g.ellipse(x, y, Math.max(.5, rx), Math.max(.5, ry), 0, 0, TAU); if (fill){ g.fillStyle = rgba(c, a); g.fill(); } else { g.strokeStyle = rgba(c, a); g.lineWidth = w || 1; g.stroke(); } }
/* a ring of light on a great cast (stature 2 and up, view/grandfx.js): never a hard stroked ring ("light soft like ray tracing,
   not rings of brightness", 11 Dec) but a soft pool where it lay and motes along its edge, twinkling, so the shape still reads */
function ring(C, g, x, y, rx, ry, c, a, w){ if (!C.big){ ell(g, x, y, rx, ry, c, a, w); return; } if (!(a > .01) || !(rx > 1)) return;
  if (rx > 12){ const k = Math.max(.2, ry/rx); g.save(); g.translate(x, y); g.scale(1, k); glow(g, 0, 0, rx*1.05, c, .22*a); g.restore(); } add(g);      // (small rings, motes alone)
  const n = Math.max(6, Math.min(12, r0(rx/5))), ph = C.now*1.7 + x*.13, ga = g.globalAlpha; g.fillStyle = rgba(c, 1);      // (one colour, the twinkle in the alpha: no colour string per mote)
  for (let i = 0; i < n; i++){ const an = i/n*TAU + Math.sin(ph + i)*.12; g.globalAlpha = ga*Math.min(1, a*(.55 + .45*Math.sin(ph*3 + i*2.1))); g.fillRect(r0(x + Math.cos(an)*rx - 1), r0(y + Math.sin(an)*ry - 1), 2, 2); } g.globalAlpha = ga; }
function poly(g, pts, c, a, stroke){ g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (stroke){ g.strokeStyle = rgba(c, a); g.lineWidth = stroke; g.stroke(); } else { g.fillStyle = rgba(c, a); g.fill(); } }

/* ------------------------------------------------------------------ particles, one look per element */
const RUNES = [[1, 0, 0, 1, 1, 1, 0, 1, 0], [1, 1, 1, 0, 1, 0, 0, 1, 0], [1, 0, 1, 0, 1, 0, 1, 0, 1], [0, 1, 0, 1, 1, 1, 1, 0, 1], [1, 1, 0, 1, 0, 1, 0, 1, 1], [1, 0, 0, 1, 1, 0, 1, 1, 1]];
/* the small many-pixel particles (a rune, a note, a flake, a leaf, a feather) painted once into a tiny cached sprite and laid
   with one call (a frame lays hundreds) */
const PS = new Map();
function pspr(kind, R, v, flip){ if (typeof document === 'undefined') return null; const key = kind + R[0] + R[1] + R[2] + R[3] + v + (flip ? 'f' : ''); let cv = PS.get(key); if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = cv.height = 5; const q = cv.getContext('2d'), P = (x, y, w, h, c, al) => { q.fillStyle = `rgba(${c},${al == null ? 1 : al})`; q.fillRect(x, y, w, h); }, [c0, c1, c2, c3] = R;
  if (kind === 'rune'){ const Pn = RUNES[v % RUNES.length]; for (let k = 0; k < 9; k++) if (Pn[k]) P(1 + k % 3, 1 + ((k/3) | 0), 1, 1, k === 4 ? c0 : c1); }
  else if (kind === 'note'){ P(0, 4, 2, 1, c2); P(0, 3, 2, 1, c2); P(1, 0, 1, 4, c1); P(2, 0, 2, 1, c1); P(0, 3, 1, 1, c0); }
  else if (kind === 'flake'){ P(2, 2, 1, 1, c0); P(1, 2, 1, 1, c1, .6); P(3, 2, 1, 1, c1, .6); P(2, 1, 1, 1, c1, .6); P(2, 3, 1, 1, c1, .6); }
  else if (kind === 'leaf'){ P(1, 2, 2, 1, c2); P(flip ? 1 : 2, 1, 1, 1, c1); P(flip ? 2 : 1, 3, 1, 1, c3, .8); }
  else if (kind === 'feather'){ P(2, 1, 1, 3, c1); P(3, 2, 1, 2, c2, .8); P(1, 2, 1, 1, c2, .6); }
  if (PS.size > 600) PS.clear(); PS.set(key, cv); return cv; }
function lay(g, cv, X, Y, a){ const ga = g.globalAlpha; g.globalAlpha = ga*Math.min(1, a); g.drawImage(cv, X - 2, Y - 2); g.globalAlpha = ga; }
export function part(g, kind, x, y, s, R, a, ang, i){
  if (a <= .01) return; const X = r0(x), Y = r0(y), [c0, c1, c2, c3] = R;
  if (kind === 'rune' || kind === 'note' || kind === 'flake' || kind === 'leaf' || kind === 'feather'){ const flip = kind === 'leaf' && (((ang || 0) % TAU) + TAU) % TAU >= Math.PI, cv = pspr(kind, R, i || 0, flip);
    if (cv){ if (kind === 'leaf' || kind === 'feather') paint(g); else add(g); lay(g, cv, X, Y + (kind === 'note' ? -2 : 0), a); return; } }
  switch (kind){
    case 'ember': add(g); px(g, X, Y, 1, 2, c2, a); px(g, X, Y, 1, 1, c0, a); if (s > 1) glow(g, X, Y, 3*s, c2, .25*a); break;
    case 'spark': add(g); line(g, x, y, x - Math.cos(ang)*(2 + s), y - Math.sin(ang)*(2 + s), c1, a); px(g, X, Y, 1, 1, c0, a); break;
    case 'shard': { add(g); const l = 2 + s*1.6, ca = Math.cos(ang), sa = Math.sin(ang); poly(g, [[x + ca*l, y + sa*l], [x - sa*1.1, y + ca*1.1], [x - ca*l*.5, y - sa*l*.5], [x + sa*1.1, y - ca*1.1]], c1, a*.9); px(g, x + ca*l*.6, y + sa*l*.6, 1, 1, c0, a); break; }
    case 'arc': add(g); line(g, x - 2, y, x, y - 2, c1, a); line(g, x, y - 2, x + 1, y + 1, c1, a); px(g, X, Y - 1, 1, 1, c0, a); break;
    case 'mote': add(g); px(g, X, Y, 1, 1, c0, a); if (s > 0 || ((i || 0) & 1)) glow(g, X + .5, Y + .5, 2.5 + s, c1, .3*a); else px(g, X - 1, Y, 3, 1, c1, .3*a); break;
    case 'rune': { add(g); const P = RUNES[(i || 0) % RUNES.length]; for (let k = 0; k < 9; k++) if (P[k]) px(g, X - 1 + k % 3, Y - 1 + ((k/3) | 0), 1, 1, k === 4 ? c0 : c1, a); break; }
    case 'wisp': paint(g); g.fillStyle = rgba(c3, .5*a); g.beginPath(); g.arc(x, y, 1.5 + s, 0, TAU); g.fill(); add(g); px(g, X, Y - 1, 1, 1, c1, .7*a); break;
    case 'drop': paint(g); px(g, X, Y, 1, 2, c2, a); px(g, X, Y, 1, 1, c1, a*.8); break;
    case 'bubble': add(g); g.strokeStyle = rgba(c1, a); g.lineWidth = 1; g.beginPath(); g.arc(x, y, 1 + s*.5, 0, TAU); g.stroke(); px(g, X, Y - 1, 1, 1, c0, a); break;
    case 'leaf': { paint(g); const q = (((ang || 0) % TAU) + TAU) % TAU < Math.PI ? 1 : -1; px(g, X, Y, 2, 1, c2, a); px(g, X + (q > 0 ? 1 : 0), Y - 1, 1, 1, c1, a); px(g, X + (q > 0 ? 0 : 1), Y + 1, 1, 1, c3, a*.8); break; }
    case 'chunk': paint(g); px(g, X, Y, 2 + (s > 1 ? 1 : 0), 2, c3, a); px(g, X, Y, 2 + (s > 1 ? 1 : 0), 1, c1, a); break;
    case 'streak': add(g); line(g, x, y, x - Math.cos(ang)*(3 + s*2), y - Math.sin(ang)*(3 + s*2)*.6, c1, a*.8); break;
    case 'note': add(g); px(g, X, Y, 2, 2, c2, a); px(g, X + 1, Y - 4, 1, 4, c1, a); px(g, X + 2, Y - 4, 2, 1, c1, a); px(g, X, Y, 1, 1, c0, a); break;
    case 'flake': add(g); px(g, X, Y, 1, 1, c0, a); px(g, X - 1, Y, 1, 1, c1, a*.6); px(g, X + 1, Y, 1, 1, c1, a*.6); px(g, X, Y - 1, 1, 1, c1, a*.6); px(g, X, Y + 1, 1, 1, c1, a*.6); break;
    case 'feather': paint(g); px(g, X, Y, 1, 3, c1, a); px(g, X + 1, Y + 1, 1, 2, c2, a*.8); px(g, X - 1, Y + 1, 1, 1, c2, a*.6); break;
    case 'star': add(g); px(g, X, Y - 1 - s, 1, 3 + s*2, c1, a); px(g, X - 1 - s, Y, 3 + s*2, 1, c1, a); px(g, X, Y, 1, 1, c0, a); glow(g, X + .5, Y + .5, 3 + s*2, c1, .3*a); break;
    case 'smoke': paint(g); g.fillStyle = rgba(R[R.length - 1] || c3, a*.38); g.beginPath(); g.arc(x, y, 2 + s*2, 0, TAU); g.fill(); break;
    default: add(g); px(g, X, Y, 1, 1, c1, a);
  }
}
/* an upward chevron (the friend's sign) and a downward one (a curse's) */
function chev(g, x, y, w, c, a, down){ const d = down ? -1 : 1; g.strokeStyle = rgba(c, a); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - w, y + d*w*.7); g.lineTo(x, y); g.lineTo(x + w, y + d*w*.7); g.stroke(); }
/* a jagged impact star (harm): spikes in the element's colours, a pale core, short-lived */
function impact(g, x, y, s, R, a, seed){ if (a <= 0) return; add(g); const n = 7, q = rand(seed || 3);
  const pts = []; for (let i = 0; i < n*2; i++){ const an = i/(n*2)*TAU + q()*.3, rr = (i % 2 ? 2.5 : 6 + q()*5)*s; pts.push([x + Math.cos(an)*rr, y + Math.sin(an)*rr*.75]); }
  poly(g, pts, R[2], .55*a); const in2 = pts.map(([px2, py2]) => [x + (px2 - x)*.55, y + (py2 - y)*.55]); poly(g, in2, R[1], .7*a); glow(g, x, y, 7*s, R[1], .35*a); px(g, x - 1, y - 1, 2, 2, R[0], a); }

/* ------------------------------------------------------------------ who is who */
const whoIs = (run, id) => id == null ? null : run.heroes.find(h => h.id === id) || run.foes.find(h => h.id === id) || (run.strangers || []).find(h => h.id === id) || (run.npcs || []).find(h => h.id === id) || null;
const gone = e => !e || e.alive === false || e.downed || e.dead || e.away;
/* the kind of a skill (its row), cached */
const KIND = {}; export const kindOf = sid => KIND[sid] || (KIND[sid] = (skillOf(sid) || {}).kind || 'strike');
/* the side a cast is on, from the caster's side and the skill's kind */
export function sideOf(sid, caster, run){ const q = skillOf(sid) || {}, base = q.kind === 'zone' ? (q.holy ? 'mixed' : 'harm') : sideOfKind(q.kind);
  if (base !== 'harm' && enemyOf(run, caster)) return 'theirs'; return base; }
/* how long a cast lasts on screen */
const LIFE = {fall: 1.5, form: 1.45, revive: 1.55, still: 1.4, vortex: 1.45, spirits: 1.4, bloom: 1.3, shell: 1.2, surge: 1.25, emblem: 1.3, unmake: 1.3, quake: 1.1, erupt: 1.3, notes: 1.3,
  missile: 1.05, beam: .95, chain: .85, pillar: 1.15, nova: 1, stab: .75, sweep: .85, dash: .9, rift: 1.1, hex: 1.1, bind: 1.2, smoke: 1.1, images: 1.1, roar: 1, taunt: 1, drops: .9, burst: .8, aura: .8};
export function spellLife(sid){ const L = SPELLS[sid]; if (!L) return .9; let b = .8; for (const [n] of L[1]) b = Math.max(b, LIFE[n] || .9); return b + ({M: .15, L: .25, A: .4}[TIER[sid]] || 0); }

/* ------------------------------------------------------------------ a cast into the world (view/world.js ingest)
   e = the sim's {type: 'skill', id, name, sid, x, y, tx, ty}; fx, nums the world view's lists. Works out who the cast
   reaches (its target, the friends a heal or a ward or a song reaches, the foes an area strikes) so each part follows the
   one it is on; the cast's name in gold when it does good to the Company, and a short word over each other friend. */
/* in a raid fought by squads a cast's name is said only where it tells something: a big one of a captain's or of our own
   people, and whatever turns a fight; never two rising near each other. Its look is as bright as ever */
const TURNS = /^(revive|raise|miracle|deathless|intercept|timestop|form)$/;
export function named(nums, run, u, q){ if (!squadRaid(run)) return true; const sq = u && squadOf(run, u), ours = u && (run.raid.away ? u.team === 1 : u.team !== 1); if (!u || !(TURNS.test(q.kind) || (bigSkill(q) || u.lt || u.kit) && (ours || sq && sq.lead === u.id || u.lt || u.kit))) return false;
  const N = nums.filter(m => (m.skill || m.pw) && !m.dmg && m.t < 1); return N.length < 2 && !N.some(m => Math.hypot((m.cx || 0) - u.x, (m.cy || 0) - u.y) < 5); }
export const WORD_DY = -54, WORD_LIFE = .9, WORD_ROOM = 1.8;      // a friend's word: starts a little below the feet (world.js draws a label 44 px over its point, less dy), rises for .9 s
const REACH = {heal: 5, wardall: 6, buff: 7, choir: 99, martyr: 99, mercy: 99, rampart: 4, avenge: 7, miracle: 99, zone: 2.5};
export function spellIngest(e, fx, nums, run){
  const q = skillOf(e.sid) || {}, caster = whoIs(run, e.id), side = sideOf(e.sid, caster, run), team = caster && caster.team != null ? caster.team : 0;
  const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const pool = team === 0 ? run.heroes : run.foes, foes = team === 0 ? run.foes : run.heroes;
  let tgt = null, best = .6; for (const u of run.heroes.concat(run.foes)){ if (u === caster) continue; const d = Math.hypot(u.x - e.tx, u.y - e.ty); if (d < best){ best = d; tgt = u; } }
  let al = []; const r = REACH[q.kind];
  if (side !== 'harm'){ if (/^(heal|hot|beacon|revive|raise|martyr|intercept)$/.test(q.kind)) al = tgt && pool.includes(tgt) ? [tgt] : caster ? [caster] : [];
    else if (/^(ward|frenzy|deathless|last|evade|vanish|form|pact|tauntall|echo|spirits|fiendfury)$/.test(q.kind)) al = caster ? [caster] : [];
    else if (r && caster) al = pool.filter(a => !gone(a) && near(a, caster) < r);
    else if (caster) al = [caster]; }
  const hits = side === 'friend' || side === 'theirs' ? [] : foes.filter(f => !gone(f) && f.kind !== 'cage' && (tgt === f || (/^(whirl|tauntall|timestop|roomshot)$/.test(q.kind) && caster && near(f, caster) < (q.r || (q.kind === 'whirl' ? 1.8 : 7))) || (/^(blast|splash|vortex|meteors|zone|chain|multi)$/.test(q.kind) && near(f, {x: e.tx, y: e.ty}) < (q.r || 1.8)))).slice(0, 6);
  const rank = caster && caster.skills ? ((caster.skills.find(z => z.id === e.sid) || {}).rank || 1) : 1;
  const f = {k: 'skillfx', sid: e.sid, id: e.id, x: e.x, y: e.y, tx: e.tx, ty: e.ty, tid: tgt ? tgt.id : null, al: al.map(a => a.id), hits: hits.map(h => h.id), side, rank, t: 0, life: side === 'theirs' ? spellLife(e.sid) : Math.max(spellLife(e.sid), grandLife(skillStature(e.sid))), seed: 1 + Math.floor(Math.random()*999)};
  fx.push(f);
  const col = side === 'friend' ? SIDE_COL.friend.word : side === 'theirs' ? SIDE_COL.theirs.word : side === 'mixed' ? '#ffd9a0' : SIDE_COL.harm.word;
  const say = named(nums, run, caster, q);
  if (e.name && say) nums.push({cx: e.x, cy: e.y, id: e.id, foe: team !== 0, x: 0, y: 0, t: 0, n: e.name.toUpperCase(), skill: true, col, dx: 0, dy: 12, follow: true, life: 1.3});
  // the word, once for the friends it reaches (never one a head: words standing together pile up), at their middle, from
  // below their feet rising to their waists, so it never meets the cast's name over the caster's head or the name tags;
  // unsaid when another word is still rising there (like speech: no room, no word)
  const word = WORD[q.kind] || (q.kind === 'buff' || q.kind === 'frenzy' ? STAT_WORD[q.k] : null), others = al.filter(a => a !== caster);
  if (word && say && side !== 'harm' && others.length && nums.length < 14){ const wx = others.reduce((s2, a) => s2 + a.x, 0)/others.length, wy = others.reduce((s2, a) => s2 + a.y, 0)/others.length;
    if (!nums.some(m => m.word && m.t < .7 && Math.hypot(m.x - wx, m.y - wy) < WORD_ROOM)) nums.push({x: wx, y: wy, t: 0, n: word, col: side === 'theirs' ? SIDE_COL.theirs.word : '#ffe9a8', dx: 0, dy: WORD_DY, life: WORD_LIFE, word: true}); }
  return f;
}

/* ------------------------------------------------------------------ one cast, every frame */
export function drawSpell(g, f, S, run, now, pos){
  const L = SPELLS[f.sid]; if (!L) return false;
  const caster = whoIs(run, f.id); if (gone(caster) || kindOf(f.sid) === 'passive') return true;      // nothing outlives its caster (and a passive is never cast)
  if (run.inFight === false && f.t > f.life*.55 && f.side !== 'friend') return true;     // nor the fight (what is left of a strike)
  const P = pos || (e => [e.x, e.y]), k = clamp(f.t/f.life), tier = TIER[f.sid], el = ELEM[L[0]] || ELEM.steel;
  const [cx, cy] = P(caster), [hx, hy] = S(cx, cy), T = whoIs(run, f.tid), [twx, twy] = T && !gone(T) ? P(T) : [f.tx, f.ty], [tx, ty] = S(twx, twy);
  const fc = caster.facing || (tx >= hx ? 1 : -1), dir = Math.atan2(ty - hy, tx - hx);
  const st = f.side === 'theirs' ? 0 : skillStature(f.sid), grand = Math.min(2.4, (1 + ((f.rank || 1) - 1)*.07 + ({M: .25, L: .45, A: .75}[tier] || 0))*STAT.reach[st]);      // (its stature: a wider reach from 1, view/stature.js)
  const scr = ids => (ids || []).map(id => whoIs(run, id)).filter(e => e && !gone(e)).map(e => { const [x, y] = S(...P(e)); return [x, y, e]; });
  const side = f.side || 'harm', theirs = side === 'theirs';
  const C = {g, S, run, now, f, k, el, R: el.ramp, side, theirs, grand, tier, hx, hy, tx, ty, fc, dir, hand: [hx + fc*6, hy - 17], W: .14, I: .14, live: 1 - clamp((k - .72)/.28),
    allies: scr(f.al), foes: scr(f.hits), rnd: rand(f.seed || 1), sid: f.sid, kind: kindOf(f.sid), caster, P,
    FR: theirs ? SIDE_COL.theirs.ramp : SIDE_COL.friend.ramp};
  if (!C.foes.length && side !== 'friend' && side !== 'theirs' && T && !gone(T) && T !== caster) C.foes = [[tx, ty, T]];
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const own = FXCAP.onlyLayers;
  const big = C.big = st >= 2 && C.kind !== 'passive' && !own;      // a great cast: its event in place of the rune circle, the echo ring, the scar and the shake (view/grandfx.js)
  if (C.kind !== 'passive' && !own){ gather(C); if (!big && (tier || (f.rank || 1) >= 4)) circle(C); }
  for (const [name, o] of L[1]){ const fn = LAYERS[name]; if (fn){ fn(C, o || {}); if (FXSTAT.on) FXSTAT.layers[name] = (FXSTAT.layers[name] || 0) + 1; } }
  if (big) grandCast(C, st, L[0]);      // (and its impact rings left out: the event's strike lands there instead)
  if (own){ g.restore(); return true; }
  /* its stature's steps (view/stature.js): a second beat after the impact, the scar and the room dimming, the small shake */
  if (st && C.kind !== 'passive'){ const self = side === 'friend' || /^(whirl|tauntall|form|frenzy|ward)$/.test(C.kind), ix = self ? hx : tx, iy = self ? hy : ty, wx = self ? cx : twx, wy = self ? cy : twy;
    if (!f.landed && k >= C.I){ f.landed = true; dimAt(wx, wy, 16*Math.min(1.5, grand), now, st); if (!big) scarAt(wx, wy, 12*Math.min(1.5, grand), now, side === 'friend' ? '230,210,140' : '30,20,16', side === 'friend' ? 0 : st, run && run.d); if (!big) shakeAt(now, side === 'friend' ? 0 : st); }
    if (st >= STAT.beat && !big) echoBeat(g, ix, iy, 18*Math.min(1.5, grand), C.R[1], (k - C.I - .06)/.42); }
  if (side === 'friend' || side === 'theirs' || side === 'mixed') friendSign(C);
  if (side === 'harm' || side === 'mixed') harmSign(C);
  scar(C, L);
  if (tier === 'A'){ crownMotes(C); if (!big && k > C.I && k < C.I + .1) flash(g, C.R[1], .035*bell((k - C.I)/.1)); }
  g.restore(); return true;
}
/* several casts at once share their light (set by view/skillfx.js before each frame's casts) */
export function setLive(n){ DIM = n > FXCAP.live ? FXCAP.live/n : 1; }

/* ------------------------------------------------------------------ the beats every cast shares */
const u = (C, a, b) => clamp((C.k - a)/(b - a));
/* the gather: the element drawn to the hand (a friend's motes rise into it; a harm's spiral in) */
function gather(C){ const q = u(C, 0, C.W), a = q < 1 ? 1 : 1 - u(C, C.W, C.W + .06); if (a <= 0) return; const {g, hand: [x, y], R, el} = C, n = r0(9*Math.min(1.6, C.grand)), up = C.side !== 'harm';
  for (let i = 0; i < n; i++){ const an = i/n*TAU + C.f.seed, d = (1 - ease(q))*(16 + (i % 3)*4) + 1.5, wob = up ? 0 : q*2.2;
    const px2 = x + Math.cos(an + wob)*d, py2 = y + (up ? Math.abs(Math.sin(an))*d*.9 : Math.sin(an + wob)*d*.7);
    part(g, el.part === 'note' || el.part === 'leaf' || el.part === 'chunk' ? 'mote' : el.part, px2, py2, 1, R, a*(.4 + .6*q), an + Math.PI, i); }
  glow(g, x, y, 4 + 5*q*C.grand, R[1], .32*q*a); }
/* the rune circle (rank 4 and 5, Mastery, Legendary, Ascended): turning under the hero, in the element's runes */
function circle(C){ const {g, hx, hy, R, tier, now, k} = C, a = clamp(k*5)*C.live*(tier === 'M' ? .7 : tier ? .9 : .5), rr = (tier === 'A' ? 30 : tier ? 23 : 17)*Math.min(1.3, C.grand*.8); if (a <= 0) return; add(g);
  for (const [r, al] of [[rr, 1], [rr - 4, .55]].concat(tier === 'A' ? [[rr + 6, .7]] : [])) ell(g, hx, hy, r, r*.48, R[1], a*al*.8, 1);
  const n = tier === 'A' ? 14 : 10; for (let i = 0; i < n; i++){ const an = i/n*TAU + now*(i % 2 ? .5 : .5), ppx = hx + Math.cos(an)*(rr - 2), ppy = hy + Math.sin(an)*(rr - 2)*.48; part(g, 'rune', ppx, ppy, 1, R, a*.9, 0, i); }
  for (let i = 0; i < 3; i++){ const a0 = i/3*TAU - now*.7, a1 = a0 + TAU/3; line(g, hx + Math.cos(a0)*(rr - 4), hy + Math.sin(a0)*(rr - 4)*.48, hx + Math.cos(a1)*(rr - 4), hy + Math.sin(a1)*(rr - 4)*.48, R[2], a*.45); }
  glow(g, hx, hy, rr, R[2], .14*a); }
/* the Ascended's crown of motes over the caster */
function crownMotes(C){ const {g, hx, hy, R, now} = C; for (let i = 0; i < 8; i++){ const an = i/8*TAU + now*1.6; part(g, 'mote', hx + Math.cos(an)*12, hy - 46 + Math.sin(an)*3, 1, R, C.live*(.6 + .4*Math.sin(now*6 + i)), 0); } }
/* the friend's sign on each friend reached: a ring settling under the feet, chevrons climbing through them, motes rising,
   the badge over the head (plus, shield, chevrons, sun) */
function friendSign(C){ const {g, k, now} = C, a0 = u(C, C.I, C.I + .12)*C.live; if (a0 <= 0) return; const FR = C.FR, kind = C.kind, B = BADGE[kind] || 'chevrons';
  if (FXSTAT.on) FXSTAT[C.theirs ? 'theirs' : 'friend']++;
  const tint = C.theirs ? SIDE_COL.theirs.sick : kind === 'heal' || kind === 'hot' || kind === 'beacon' || kind === 'choir' ? SIDE_COL.friend.heal : /ward|rampart|mercy|intercept/.test(kind) ? SIDE_COL.friend.ward : FR[1];
  const list = C.allies.length ? C.allies : [[C.hx, C.hy, C.caster]];
  list.forEach(([x, y], j) => friendAt(g, x, y, u(C, C.I + j*.03, C.I + .5 + j*.03), a0, B, C.theirs, now, tint, j, C.big));
}
/* the friend's sign on one friend: q how far through, a its strength, B the badge; theirs in crimson (exported for the
   callings' own heals, view/skillfx.js) */
export function friendAt(g, x, y, q, a, B, theirs, now, tint, j, big){ const C = {big: !!big, now}, FR = theirs ? SIDE_COL.theirs.ramp : SIDE_COL.friend.ramp; tint = tint || (theirs ? SIDE_COL.theirs.sick : FR[1]); j = j || 0; if (a <= 0) return;
  add(g); const rr = 9 + 4*ease(clamp(q*1.6)); ring(C, g, x, y, rr, rr*.45, FR[1], .75*a, 1); ring(C, g, x, y, rr - 3, (rr - 3)*.45, tint, .35*a, 1);
  /* soft rings of light rising up through the friend, narrowing as they climb (iq-m5-297, the user: the climbing chevrons
     read as sharp angles round a healed friend; a curse's downward chevrons stay) */
  for (let i = 0; i < 3; i++){ const ph = (q*1.3 + i/3) % 1, yy = y - 2 - ph*26, rw = 7 - ph*3; ring(C, g, x, yy, rw, rw*.42, i === 1 ? tint : FR[1], a*(1 - ph)*.7, 1); }
  for (let i = 0; i < 5; i++){ const ph = (now*.9 + i/5 + j*.13) % 1; px(g, x - 6 + (i*3) % 12, y - 4 - ph*30, 1, 2, i % 2 ? FR[0] : tint, a*(1 - ph)*.8); }
  badge(g, x, y - 42 - 4*ease(q), B, theirs, a*bell(clamp(q*1.4)), tint); }
/* the badge: plus (a heal), shield (a ward), chevrons (a strength), sun (a revive); theirs barbed */
function badge(g, x, y, kind, theirs, a, tint){ if (a <= .02) return; const F = theirs ? SIDE_COL.theirs : SIDE_COL.friend, c = theirs ? F.badge : F.badge, X = r0(x), Y = r0(y);
  paint(g); g.fillStyle = rgba('40,26,20', .55*a); g.beginPath(); g.arc(X + .5, Y + .5, 5, 0, TAU); g.fill(); add(g);
  if (kind === 'plus'){ px(g, X - 1, Y - 3, 3, 7, c, a); px(g, X - 3, Y - 1, 7, 3, c, a); px(g, X, Y - 2, 1, 5, '255,255,240', a*.8); }
  else if (kind === 'shield'){ poly(g, [[X - 3, Y - 3], [X + 4, Y - 3], [X + 4, Y + 1], [X + .5, Y + 4], [X - 3, Y + 1]], c, a); px(g, X - 1, Y - 2, 1, 3, '255,255,240', a*.7); }
  else if (kind === 'sun'){ ell(g, X + .5, Y + .5, 2.5, 2.5, c, a, 1, true); for (let i = 0; i < 8; i++){ const an = i/8*TAU; px(g, X + Math.cos(an)*4.5, Y + Math.sin(an)*4.5, 1, 1, c, a); } }
  else { chev(g, X + .5, Y - 1, 3, c, a); chev(g, X + .5, Y + 2, 3, tint || c, a*.8); }
  if (theirs) for (const [dx, dy] of [[-5, -4], [5, -4], [-5, 4], [5, 4]]) px(g, X + dx, Y + dy, 1, 1, SIDE_COL.theirs.ramp[2], a);      // the barbs: a foe's blessing, never the Company's
  glow(g, X, Y, 9, c, .3*a); }
/* the harm's sign on each foe struck, at the impact: a jagged star in the element */
function harmSign(C){ const a = 1 - u(C, C.I, C.I + .22); if (C.k < C.I || a <= 0 || !C.foes.length) return; if (FXSTAT.on) FXSTAT.harm++;
  C.foes.forEach(([x, y], j) => impact(C.g, x, y - 14, 1.05*Math.min(1.5, C.grand), C.R, a, C.f.seed + j)); }
/* the scar a cast leaves on the ground, by its element: scorch, rime, a ring of light, a sigil, leaves, blood, cracks */
function scar(C, L){ const a = clamp((C.k - C.I)*4)*C.live; if (a <= 0 || C.kind === 'passive') return; const {g, R} = C, el = L[0];
  const [x, y] = C.side === 'friend' || /^(whirl|tauntall|form|frenzy|ward)$/.test(C.kind) || L[1].some(([n, o]) => o && (o.at === 'h' || o.at === 'self')) ? [C.hx, C.hy] : [C.tx, C.ty], r = 14*Math.min(1.5, C.grand), q = rand(C.f.seed*3 + 1);
  if (el === 'fire' || el === 'dawn' || el === 'earth' || el === 'blood' || el === 'steel' || el === 'fel'){ paint(g);
    for (let i = 0; i < (el === 'blood' ? 8 : 6); i++){ const ppx = x + (q() - .5)*r*1.6, ppy = y + (q() - .5)*r*.6; if (el === 'blood'){ g.fillStyle = rgba('110,14,20', .55*a); g.beginPath(); g.ellipse(ppx, ppy, 1 + q()*2, .6 + q(), 0, 0, TAU); g.fill(); }
      else { let an = q()*TAU, sx = x, sy = y; g.strokeStyle = rgba('24,16,14', .5*a); g.lineWidth = 1; g.beginPath(); g.moveTo(sx, sy); for (let j = 0; j < 3; j++){ an += (q() - .5)*.9; sx += Math.cos(an)*r*.33; sy += Math.sin(an)*r*.16; g.lineTo(sx, sy); } g.stroke(); } }
    if (el === 'fire' || el === 'fel' || el === 'dawn'){ add(g); for (let i = 0; i < 6; i++) px(g, x + (q() - .5)*r*1.3, y + (q() - .5)*r*.5, 1, 1, R[2], a*(.4 + .4*Math.sin(C.now*5 + i))); } }
  else { add(g); ring(C, g, x, y, r*.85, r*.4, R[2], .5*a, 1); glow(g, x, y + 1, r, R[2], .14*a);
    if (el === 'frost') for (let i = 0; i < 6; i++){ const an = i/6*TAU; line(g, x, y, x + Math.cos(an)*r*.8, y + Math.sin(an)*r*.38, R[1], .6*a); }
    else if (el === 'nature') { paint(g); for (let i = 0; i < 6; i++) part(g, 'leaf', x + (q() - .5)*r*1.4, y + (q() - .5)*r*.5, 1, R, a, q()*TAU); }
    else for (let i = 0; i < 6; i++){ const an = i/6*TAU + C.now*.4; part(g, 'rune', x + Math.cos(an)*r*.8, y + Math.sin(an)*r*.38, 1, R, a*.7, 0, i); } }
}

/* ------------------------------------------------------------------ the layers */
const LAYERS = {};
/* sweep: a weapon's crescent, banded (a wide faint wake, the element's body, a bright leading edge), sparks thrown off it */
LAYERS.sweep = (C, o) => { const {g, R, hx, hy, dir, el} = C, n = o.n || 1, T0 = C.W*.6; C.I = Math.max(C.I, T0 + .1);
  for (let j = 0; j < n; j++){ const q = u(C, T0 + j*.12, T0 + j*.12 + (o.spin ? .5 : .22)), live = 1 - u(C, T0 + j*.12 + .2, T0 + j*.12 + .55); if (q <= 0 || live <= 0) continue;
    const span = o.span || 2, r = (o.r || 24)*1.18*Math.min(1.3, .85 + .15*C.grand)*(o.spin ? 1 : .8 + .2*ease(q)), spin = o.spin ? q*TAU*o.spin : 0, flip = j % 2 ? -1 : 1;
    const cx = o.down ? C.tx : hx, cy = o.down ? C.ty - 30 : hy - 14, base = o.down ? -1.2 : dir;
    const a1 = base - flip*span/2 + flip*(spin + span*ease(clamp(q*1.4))), a0 = a1 - flip*Math.min(o.spin ? 3.4 : span*.85, Math.abs(a1 - (base - flip*span/2)) + .01);
    const seg = 9; add(g);
    for (let s = 1; s <= seg; s++){ const qa = a0 + (a1 - a0)*(s - 1)/seg, qb = a0 + (a1 - a0)*s/seg, w = s/seg;
      const arc = (rr, c, al, lw) => { g.strokeStyle = rgba(c, al); g.lineWidth = lw; g.beginPath(); g.ellipse(cx, cy, rr, rr*(o.down ? .9 : .55), 0, Math.min(qa, qb), Math.max(qa, qb)); g.stroke(); };
      arc(r, R[3], .32*live*w, (o.heavy ? 14 : 10)*w); arc(r, R[2], .6*live*w, (o.heavy ? 6 : 4)*w); arc(r + 1, R[1], .9*live*w, 1.4); if (s === seg) arc(r + 2, R[0], live, 1); }
    const ex = cx + Math.cos(a1)*r, ey = cy + Math.sin(a1)*r*(o.down ? .9 : .55), pr = rand(C.f.seed + j);
    for (let i = 0; i < 8 + (o.heavy || 0)*3; i++){ const an = a1 + flip*Math.PI/2 + (pr() - .5)*1.4, v = 6 + pr()*14, t = q, ppx = ex + Math.cos(an)*v*t, ppy = ey + Math.sin(an)*v*t*.7 + 10*t*t;
      part(g, o.k === 'axe' || el === ELEM.blood ? (i % 3 ? 'drop' : 'spark') : o.k === 'radiant' ? 'mote' : 'spark', ppx, ppy, 1, R, live*(1 - t*.5), an, i); }
    glow(g, ex, ey, 7, R[1], .4*live);
    if (o.spin && q > .3){ paint(g); for (let i = 0; i < 10; i++){ const an = i/10*TAU + q*4, rr = r*.9 + (i % 3)*3; part(g, 'smoke', hx + Math.cos(an)*rr, hy + Math.sin(an)*rr*.45, 1, [R[3], R[3], R[3], R[3], el.smoke], .35*live*(1 - q)); } } } };
/* stab: quick thrusts through the foe from behind (glint, a line through it), a kick, an execution's falling cut */
LAYERS.stab = (C, o) => { const {g, R, tx, ty, hx} = C, n = o.n || 1; C.I = Math.max(C.I, C.W + .06);
  for (let j = 0; j < n; j++){ const q = u(C, C.W + j*.1, C.W + j*.1 + .16), live = 1 - u(C, C.W + j*.1 + .1, C.W + j*.1 + .4); if (q <= 0 || live <= 0) continue;
    const side = (hx < tx ? 1 : -1), off = (j - (n - 1)/2)*4;
    if (o.k === 'kick'){ add(g); for (let i = 0; i < 6; i++){ const an = -2.4 + i*.3*q; part(g, 'streak', tx - side*8 + Math.cos(an)*12, ty - 10 + Math.sin(an)*8, 1, R, live, an + 1.5); } impact(g, tx, ty - 14, .9, R, live, C.f.seed); continue; }
    if (o.k === 'execute'){ const y0 = ty - 60 + 46*easeIn(q); add(g); line(g, tx - 9, y0, tx + 9, y0 + 3, R[1], live*.9, 2); line(g, tx - 9, y0, tx + 9, y0 + 3, R[0], live, 1); glow(g, tx, y0, 10, R[1], .4*live);
      if (q >= 1){ paint(g); for (let i = 0; i < 6; i++) part(g, 'drop', tx - 4 + i*2, ty - 12 + (C.k - C.W - .26)*40 + (i % 2)*3, 1, ELEM.blood.ramp, live, 0); } continue; }
    const c = o.k === 'gold' ? ELEM.holy.ramp : o.k === 'venom' ? ELEM.poison.ramp : R, x0 = tx - side*14, y0 = ty - 18 + off, x1 = tx + side*(4 + 12*ease(q)), y1 = ty - 12 + off;
    add(g); line(g, x0, y0, x1, y1, c[2], .5*live, 3); line(g, x0, y0, x1, y1, c[1], live, 1); part(g, 'star', x1, y1, 1, c, live, 0);
    if (q < 1) glow(g, x1, y1, 6, c[1], .45*live); }
};
/* missile: arrows, bolts and thrown things, from the hand (or the air) to the target or to every foe, with a trail */
function drawMissile(g, k, x, y, ang, R, a, s, now){
  const ca = Math.cos(ang), sa = Math.sin(ang);
  if (k === 'arrow' || k === 'barb' || k === 'leafarrow'){ const l = 8*s; paint(g); line(g, x - ca*l, y - sa*l, x, y, '120,90,60', a, 1); add(g);
    poly(g, [[x + ca*3, y + sa*3], [x - sa*1.5, y + ca*1.5], [x + sa*1.5, y - ca*1.5]], k === 'barb' ? ELEM.blood.ramp[1] : R[0], a);
    for (const s2 of [-1, 1]) line(g, x - ca*l, y - sa*l, x - ca*(l - 3) + s2*sa*2, y - sa*(l - 3) - s2*ca*2, k === 'leafarrow' ? ELEM.nature.ramp[1] : '230,224,210', a);
    if (k === 'leafarrow') glow(g, x, y, 6, ELEM.nature.ramp[1], .5*a); return; }
  if (k === 'hammer' || k === 'axe' || k === 'dagger'){ g.save(); g.translate(x, y); g.rotate(now*20 + ang); paint(g);
    if (k === 'hammer'){ px(g, -1, -2, 2, 10, '150,110,70', a); add(g); px(g, -5, -6, 10, 5, R[1], a); px(g, -4, -6, 8, 1, R[0], a); glow(g, 0, -3, 9, R[1], .45*a); }
    else if (k === 'axe'){ px(g, -1, -5, 2, 10, '110,76,48', a); px(g, 0, -6, 5, 4, '200,206,216', a); px(g, 4, -6, 1, 4, '255,255,255', a); }
    else { px(g, -1, -1, 2, 4, '70,60,60', a); px(g, -1, -6, 2, 5, '220,224,236', a); px(g, 0, -6, 1, 4, '255,255,255', a); }
    g.restore(); return; }
  if (k === 'note' || k === 'heart'){ add(g); if (k === 'note') part(g, 'note', x, y, 1, R, a, 0); else { const X = r0(x), Y = r0(y); px(g, X - 2, Y - 2, 2, 2, R[1], a); px(g, X + 1, Y - 2, 2, 2, R[1], a); px(g, X - 2, Y, 5, 1, R[1], a); px(g, X - 1, Y + 1, 3, 1, R[1], a); px(g, X, Y + 2, 1, 1, R[1], a); } glow(g, x, y, 7, R[2], .45*a); return; }
  // a bolt of the element: a hot core, its glow, a short tail
  add(g); for (let i = 3; i >= 0; i--){ const bx = x - ca*i*3, by = y - sa*i*3; g.fillStyle = rgba(R[Math.min(3, i)], a*(1 - i*.2)); g.beginPath(); g.arc(bx, by, (3 - i*.5)*s, 0, TAU); g.fill(); }
  px(g, x - 1, y - 1, 2, 2, R[0], a); glow(g, x, y, 9*s, R[1], .45*a); }
LAYERS.missile = (C, o) => { const {g, R, el, now} = C, n = o.n || 1, travel = .24, t0 = C.W, foes = o.all ? (C.foes.length ? C.foes : [[C.tx, C.ty]]) : null; C.I = Math.max(C.I, t0 + travel + (o.seq ? .08*(n - 1) : 0));
  const shots = []; if (foes) foes.forEach(([x, y], i) => shots.push([x, y, i])); else if (o.ring) for (let i = 0; i < n; i++){ const an = i/n*TAU; shots.push([C.hx + Math.cos(an)*60, C.hy + Math.sin(an)*30, i]); }
  else for (let i = 0; i < n; i++){ const sp = o.fan ? (i - (n - 1)/2) : 0; shots.push([C.tx + sp*10, C.ty + sp*5 - (o.seq ? i*3 : 0), i]); }
  for (const [ex, ey0, i] of shots){ const q = u(C, t0 + (o.seq ? i*.08 : i*.025), t0 + travel + (o.seq ? i*.08 : i*.025)); if (q <= 0) continue; const ey = ey0 - 14;
    const [sx, sy] = o.air ? [C.hx, C.hy - 40] : o.fall ? [ex + 20, ey - 90] : C.hand, arcH = o.arc || (o.ring ? 0 : 8);
    if (q < 1){ const ppx = sx + (ex - sx)*q, ppy = sy + (ey - sy)*q - Math.sin(q*Math.PI)*arcH, nx = sx + (ex - sx)*Math.min(1, q + .05), ny = sy + (ey - sy)*Math.min(1, q + .05) - Math.sin(Math.min(1, q + .05)*Math.PI)*arcH, ang = Math.atan2(ny - ppy, nx - ppx);
      const tr = o.trail === 'blood' ? ELEM.blood.ramp : R; add(g); line(g, ppx - Math.cos(ang)*14, ppy - Math.sin(ang)*14, ppx, ppy, tr[2], .35, o.big ? 2 : 1);
      if (!/arrow|barb|hammer|axe|dagger/.test(o.k)) for (let j = 0; j < 5; j++){ const b = q - j*.035; if (b <= 0) break; part(g, el.part === 'note' ? 'mote' : el.part, sx + (ex - sx)*b + (C.rnd() - .5)*3, sy + (ey - sy)*b - Math.sin(b*Math.PI)*arcH + (C.rnd() - .5)*3 + j, 1, R, .8 - j*.15, ang + Math.PI, j); }
      drawMissile(g, o.k, ppx, ppy, ang, R, 1, o.big ? 1.3 : 1, now); }
    else { const qq = u(C, t0 + travel + (o.seq ? i*.08 : i*.025), t0 + travel + .3 + (o.seq ? i*.08 : i*.025)); if (qq < 1){ const pr = rand(C.f.seed + i*7); for (let j = 0; j < 7; j++){ const an = pr()*TAU, v = 4 + pr()*10; part(g, el.part === 'note' ? 'mote' : el.part === 'chunk' ? 'spark' : el.part, ex + Math.cos(an)*v*qq, ey + Math.sin(an)*v*qq*.7 + 6*qq*qq, 1, R, 1 - qq, an, j); } glow(g, ex, ey, 8, R[1], .4*(1 - qq)); } } } };
/* beam: a ray (the ghost arrow's streak, the holy light to a friend, the sun's lance, the drain's tendrils, a lance of ice) */
LAYERS.beam = (C, o) => { const {g, R, now, dir} = C, k = o.k; C.I = Math.max(C.I, C.W + .1); const q = u(C, C.W, C.W + .14), live = 1 - u(C, .6, 1); if (q <= 0 || live <= 0) return;
  const [x0, y0] = C.hand, long = /ghost|sunlance|pierce|icelance/.test(k), x1 = C.tx + (long ? Math.cos(dir)*70 : 0), y1 = C.ty - 14 + (long ? Math.sin(dir)*35 : 0), ex = x0 + (x1 - x0)*q, ey = y0 + (y1 - y0)*q, w = (o.w || 3)*Math.min(1.4, C.grand);
  if (k === 'drain'){ for (let s = 0; s < 3; s++){ const ph = s*2.1; paint(g); g.strokeStyle = rgba(R[4], .55*live); g.lineWidth = 3; g.beginPath();
      for (let i = 0; i <= 12; i++){ const t = i/12*q, xx = x0 + (C.tx - x0)*t, yy = y0 + (C.ty - 14 - y0)*t - Math.sin(t*Math.PI)*8, wv = Math.sin(t*9 - now*12 + ph)*4*Math.sin(t*Math.PI); i ? g.lineTo(xx + wv*.5, yy + wv) : g.moveTo(xx, yy); } g.stroke();
      add(g); g.strokeStyle = rgba(R[1], .8*live); g.lineWidth = 1; g.stroke(); }
    for (let i = 0; i < 6; i++){ const t = 1 - ((now*1.2 + i/6) % 1); part(g, 'mote', x0 + (C.tx - x0)*t, y0 + (C.ty - 14 - y0)*t - Math.sin(t*Math.PI)*8, 1, R, live*q, 0); } return; }
  if (k === 'holylight' || k === 'martyr'){ const mx = (x0 + C.tx)/2, my = Math.min(y0, C.ty) - 30; add(g);      // an arc of light from the hand to the friend
    for (const [lw, c, al] of [[w*2.6, R[3], .2], [w*1.4, R[2], .45], [Math.max(1, w*.5), R[0], .9]]){ g.strokeStyle = rgba(c, al*live); g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 16; i++){ const t = i/16*q, s = 1 - t, bx = s*s*x0 + 2*s*t*mx + t*t*C.tx, by = s*s*y0 + 2*s*t*my + t*t*(C.ty - 16); i ? g.lineTo(bx, by) : g.moveTo(bx, by); } g.stroke(); }      /* the arc itself drawn as far as it has reached (iq-m5-334v: a curve to a point on the straight line kinked while it grew) */
    for (let i = 0; i < 7; i++){ const t = (now*1.4 + i/7) % 1, bx = (1 - t)*(1 - t)*x0 + 2*(1 - t)*t*mx + t*t*C.tx, by = (1 - t)*(1 - t)*y0 + 2*(1 - t)*t*my + t*t*(C.ty - 16); part(g, k === 'martyr' && i % 2 ? 'drop' : 'mote', bx, by, 1, R, live*q, 0); }
    glow(g, C.tx, C.ty - 16, 14, R[1], .45*live); return; }
  add(g); for (const [lw, c, al] of [[w*3, R[3], .18], [w*1.7, R[2], .42], [w, R[1], .8], [Math.max(1, w*.35), R[0], .95]]) line(g, x0, y0, ex, ey, c, al*live, lw);
  const pr = rand(C.f.seed); for (let i = 0; i < 10; i++){ const t = pr(), bx = x0 + (ex - x0)*t, by = y0 + (ey - y0)*t; part(g, k === 'icelance' ? 'shard' : k === 'pierce' ? 'spark' : 'mote', bx + (pr() - .5)*6, by + (pr() - .5)*5 - (C.k - C.W)*8, 1, R, live*(.5 + pr()*.5), dir, i); }
  if (k === 'icelance' && q < 1){ poly(g, [[ex + Math.cos(dir)*8, ey + Math.sin(dir)*4], [ex - Math.sin(dir)*3, ey + Math.cos(dir)*2], [ex - Math.cos(dir)*10, ey - Math.sin(dir)*5], [ex + Math.sin(dir)*3, ey - Math.cos(dir)*2]], R[1], .9); }
  if (k === 'ghost' && q < 1) drawMissile(g, 'arrow', ex, ey, dir, R, 1, 1.2, now);
  glow(g, ex, ey, 10*live, R[1], .45*live); if (k === 'sunlance') for (let i = 0; i < 6; i++){ const t = i/6; glow(g, x0 + (ex - x0)*t, y0 + (ey - y0)*t, 8, R[1], .2*live); } };
/* chain: arcs leaping from foe to foe (lightning, green fel fire, creeping rot), or a shield thrown from one to the next */
function jag(x0, y0, x1, y1, n, seed, amp){ const pts = [[x0, y0]]; let s = seed*9301 + 49297; const r = () => { s = (s*9301 + 49297) % 233280; return s/233280 - .5; };
  for (let i = 1; i < n; i++){ const k = i/n; pts.push([x0 + (x1 - x0)*k + r()*amp, y0 + (y1 - y0)*k + r()*amp*.7]); } pts.push([x1, y1]); return pts; }
function bolt(g, pts, R, a, w){ for (const [lw, c, al] of [[(w || 1)*5, R[3], .2], [(w || 1)*2.5, R[2], .5], [1.2, R[0], 1]]){ g.strokeStyle = rgba(c, al*a); g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }
LAYERS.chain = (C, o) => { const {g, R, now} = C; C.I = Math.max(C.I, C.W + .05); const live = 1 - u(C, .55, 1); if (C.k < C.W || live <= 0) return;
  const nodes = [o.from === 'h' ? [C.hx, C.hy - 22] : C.hand].concat((C.foes.length ? C.foes : [[C.tx, C.ty]]).map(([x, y]) => [x, y - 14])); add(g);
  const flick = Math.floor(now*15) + C.f.seed, hop = .09;
  for (let i = 0; i + 1 < nodes.length; i++){ const q = u(C, C.W + i*hop, C.W + i*hop + .06); if (q <= 0) continue; const [ax, ay] = nodes[i], [bx, by] = nodes[i + 1], ex = ax + (bx - ax)*q, ey = ay + (by - ay)*q;
    if (o.k === 'shield'){ const cx2 = ex, cy2 = ey - Math.sin(q*Math.PI)*10; add(g); for (const [lw, c, al] of [[6, R[3], .2], [3, R[2], .45], [1, R[0], .9]]){ g.strokeStyle = rgba(c, al*live); g.lineWidth = lw; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + ex)/2, (ay + ey)/2 - 10, cx2, cy2); g.stroke(); }      // its golden wake
      if (q >= 1){ impact(g, bx, by, .9, R, live*(1 - u(C, C.W + i*hop + .06, C.W + i*hop + .3)), C.f.seed + i); for (let s2 = 0; s2 < 6; s2++) part(g, 'mote', bx + (C.rnd() - .5)*14, by + (C.rnd() - .5)*10, 1, R, live, 0); } g.save(); g.translate(cx2, cy2); g.rotate(now*14); paint(g); poly(g, [[-4, -4], [4, -4], [4, 1], [0, 5], [-4, 1]], R[2], live); add(g); px(g, -1, -3, 2, 6, R[0], live); px(g, -3, -1, 6, 2, R[0], live); g.restore(); glow(g, cx2, cy2, 9, R[1], .45*live); continue; }
    if (o.k === 'rot'){ paint(g); g.strokeStyle = rgba(R[3], .7*live); g.lineWidth = 2; g.beginPath(); for (let s = 0; s <= 10; s++){ const t = s/10*q, wv = Math.sin(t*14 + now*6)*3; const xx = ax + (bx - ax)*t, yy = ay + (by - ay)*t + wv; s ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); add(g); g.strokeStyle = rgba(R[1], .6*live); g.lineWidth = 1; g.stroke();
      for (let s = 0; s < 3; s++) part(g, 'bubble', ex + (C.rnd() - .5)*8, ey - s*4, 1, R, live, 0); continue; }
    const pts = jag(ax, ay, ex, ey, 7, flick + i*13, 12); bolt(g, pts, R, live, o.k === 'fel' ? 1.2 : 1);
    if (C.k < C.W + .15) bolt(g, jag(ax, ay, ex, ey, 7, flick + i*13 + 5, 16), R, .4*live);
    for (let b = 0; b < 2; b++){ const p = pts[2 + b*2]; if (p) bolt(g, jag(p[0], p[1], p[0] + (C.rnd() - .5)*20, p[1] + C.rnd()*14, 3, flick + b, 6), R, .5*live, .6); }
    glow(g, ex, ey, 12, R[1], .45*live); if (q >= 1) for (let s = 0; s < 4; s++) part(g, 'spark', ex + (C.rnd() - .5)*10, ey + (C.rnd() - .5)*8, 1, R, live, C.rnd()*TAU); } };
/* fall: what drops from the sky (a meteor with its tail and smoke, arrows, stars, hammers of light, a sword of judgement,
   fire, fel globs, plague ash, a phoenix, columns of light), its shadow growing on the ground before it lands */
LAYERS.fall = (C, o) => { const {g, R, el, now} = C, n = Math.min(14, r0((o.n || 1)*(o.n > 2 ? Math.min(1.4, C.grand) : 1))), drop = .36; C.I = Math.max(C.I, C.W + drop);
  const spots = []; const base = o.foes && C.foes.length ? C.foes : null;
  for (let i = 0; i < n; i++){ if (base){ const b = base[i % base.length]; spots.push([b[0] + (i >= base.length ? (C.rnd() - .5)*20 : 0), b[1] + (i >= base.length ? (C.rnd() - .5)*8 : 0)]); }
    else spots.push(n > 1 ? [C.tx + (((i*37) % 11) - 5)*(o.k === 'meteor' || o.k === 'hammers' || o.k === 'pillars' || o.k === 'phoenix' ? 10 : 6), C.ty + (((i*23) % 7) - 3)*4] : [C.tx, C.ty]); }
  const big = o.k === 'meteor' ? 1.5 : o.k === 'blade' ? (o.big ? 1.4 : 1.1) : o.k === 'phoenix' || o.k === 'pillars' ? 1.2 : .8;
  spots.forEach(([gx, gy], i) => { const t0 = C.W + i*(n > 3 ? .04 : .12), q = u(C, t0, t0 + drop), q2 = u(C, t0 + drop, t0 + drop + .45); if (q <= 0) return;
    if (q < 1){ paint(g); ell(g, gx, gy, 3 + q*9*big, (3 + q*9*big)*.45, '20,16,34', .1 + q*.28, 1, true);      // its shadow grows as it comes
      const slant = o.k === 'meteor' || o.k === 'phoenix' ? 46 : o.k === 'ash' ? -8 : 12, fx = gx + (1 - q)*slant, fy = gy - 130*(1 - easeIn(q)) - (o.k === 'blade' ? 18 : 6);
      if (o.k === 'meteor'){ const sz = n > 1 ? 5 : 7; paint(g); for (let j = 0; j < 6; j++){ g.fillStyle = rgba(el.smoke, .34 - j*.05); g.beginPath(); g.arc(fx + 16 + j*7, fy - 30 - j*13, 4 + j*1.2, 0, TAU); g.fill(); }      // the smoke it drags
        add(g); for (let j = 9; j >= 1; j--){ g.fillStyle = rgba(j < 3 ? R[1] : j < 6 ? R[2] : R[3], .7 - j*.06); g.beginPath(); g.arc(fx + j*3.6, fy - j*7.5, sz*(1.05 - j*.08), 0, TAU); g.fill(); }      // the fire it trails
        for (let j = 0; j < 6; j++) part(g, 'ember', fx + 6 + j*5 + Math.sin(now*9 + j)*3, fy - 10 - j*9, 1, R, .8 - j*.1, 0);
        glow(g, fx, fy, sz*4, R[2], .5); paint(g); ell(g, fx, fy, sz, sz, '92,58,46', 1, 1, true); px(g, fx - sz + 2, fy - sz + 2, sz, 2, '150,100,70', 1);      // the rock: lit from the upper left
        add(g); g.strokeStyle = rgba(R[1], .9); g.lineWidth = 1.5; g.beginPath(); g.arc(fx, fy, sz, -.6, 1.6); g.stroke(); px(g, fx + 1, fy + 1, 3, 2, R[0], 1); }
      else if (o.k === 'arrows') drawMissile(g, 'arrow', fx, fy, Math.atan2(130, -slant), R, 1, 1, now);
      else if (o.k === 'stars'){ part(g, 'star', fx, fy, 1, R, 1, 0); line(g, fx + 3, fy - 14, fx, fy, R[1], .4); }
      else if (o.k === 'hammers') drawMissile(g, 'hammer', fx, fy, 0, R, 1, 1, now);
      else if (o.k === 'blade'){ add(g); const L2 = 26*big; px(g, fx - 1, fy - L2, 3, L2, R[1], .85); px(g, fx, fy - L2, 1, L2, R[0], 1); px(g, fx - 5, fy - L2 + 4, 11, 2, R[2], .9); px(g, fx - 1, fy - L2 - 5, 3, 5, R[2], .9); glow(g, fx, fy - L2/2, 16, R[1], .35); }
      else if (o.k === 'phoenix'){ add(g); const fl = Math.sin(now*14 + i)*3; for (const s of [-1, 1]) poly(g, [[fx, fy - 4], [fx + s*12, fy - 10 + fl], [fx + s*7, fy - 2]], R[1], .85); poly(g, [[fx - 2, fy - 6], [fx + 2, fy - 6], [fx + 4, fy + 6], [fx - 4, fy + 6]], R[2], .9); px(g, fx - 1, fy - 7, 2, 2, R[0], 1); for (let j = 0; j < 4; j++) part(g, 'ember', fx + 10 + j*4, fy - 14 - j*6, 1, R, .8 - j*.15, 0); glow(g, fx, fy, 14, R[2], .45); }
      else if (o.k === 'pillars'){ add(g); const hh = 120*(1 - easeIn(q)); for (const [lw, al] of [[8, .18], [4, .4], [1.5, .9]]) line(g, gx, gy - 140, gx, gy - 140 + (140 - hh), R[1], al, lw); }
      else if (o.k === 'ash'){ for (let j = 0; j < 3; j++) part(g, 'flake', fx + Math.sin(now*2 + i + j)*4 + j*5, fy + j*6, 1, R, .7, 0); paint(g); part(g, 'smoke', fx, fy - 6, 1, R.concat([el.smoke]), .5, 0); }
      else { add(g); g.fillStyle = rgba(R[2], .9); g.beginPath(); g.arc(fx, fy, 2.4, 0, TAU); g.fill(); px(g, fx - 1, fy - 1, 2, 2, R[0], 1); for (let j = 1; j < 4; j++) part(g, 'ember', fx + j*1.6, fy - j*5, 1, R, .7 - j*.15, 0); glow(g, fx, fy, 7, R[2], .45); } }
    else if (q2 < 1){ const a = 1 - q2, B = big*Math.min(1.25, C.grand);
      if (o.k === 'meteor'){ glow(g, gx, gy - 6, 30*a*B, R[2], .5*a); if (!C.big) ell(g, gx, gy, 6 + ease(q2)*40*B, (6 + ease(q2)*40*B)*.47, R[1], a, 2); paint(g);
        const pr = rand(C.f.seed + i); for (let j = 0; j < 12; j++){ const an = -Math.PI/2 + (pr() - .5)*2.8, v = 16 + pr()*28; part(g, 'chunk', gx + Math.cos(an)*v*q2, gy - 6 + Math.sin(an)*v*q2 + 60*q2*q2, 1, ELEM.earth.ramp, a, 0); }
        for (let j = 0; j < 10; j++){ const an = pr()*TAU, v = 10 + pr()*22; part(g, 'ember', gx + Math.cos(an)*v*q2, gy - 8 + Math.sin(an)*v*q2*.6 - 12*q2, 1, R, a, 0); }
        for (let j = 0; j < 5; j++) part(g, 'smoke', gx + (j - 2)*7, gy - 8 - q2*20 - (j % 2)*5, 2, R.concat([el.smoke]), .7*a, 0);
        if (n === 1 && q2 < .25) flash(g, R[1], .03*(1 - q2/.25)); }
      else if (o.k === 'pillars' || o.k === 'blade'){ add(g); if (!C.big) ell(g, gx, gy, 6 + ease(q2)*26*B, (6 + ease(q2)*26*B)*.47, R[1], a, 2); glow(g, gx, gy - 10, 22*a, R[1], .45*a); for (let j = 0; j < 10; j++){ const an = j/10*TAU; part(g, 'mote', gx + Math.cos(an)*(6 + q2*20), gy - 4 + Math.sin(an)*(3 + q2*9) - q2*14, 1, R, a, 0); } }
      else { add(g); if (!C.big) ell(g, gx, gy, 3 + ease(q2)*14*B, (3 + ease(q2)*14*B)*.47, R[2], a, 1); glow(g, gx, gy - 4, 10*a, R[1], .4*a); for (let j = 0; j < 5; j++){ const an = j/5*TAU + i; part(g, el.part === 'mote' || o.k === 'stars' ? 'mote' : el.part === 'shard' ? 'shard' : o.k === 'arrows' ? 'spark' : 'ember', gx + Math.cos(an)*q2*10, gy - 4 + Math.sin(an)*q2*5 - q2*6, 1, R, a, an, j); } } } }); };
/* pillar: a column of light or fire or shadow, a hot core, soft edges, a ring at its foot, motes rising up it */
LAYERS.pillar = (C, o) => { const {g, R, now} = C, [x, y] = o.at === 't' || o.at === 'ally' ? [C.tx, C.ty] : [C.hx, C.hy], w0 = (o.w || 10)*Math.min(1.35, .85 + .15*C.grand), hgt = o.far ? 150 : 110;
  C.I = Math.max(C.I, C.W + .08); const open = ease(u(C, C.W, C.W + .14)), live = 1 - u(C, .55, 1), w = w0*open*(1 - (C.k - C.W)*.3); if (open <= 0 || live <= 0) return;
  const dark = o.k === 'doom' || o.k === 'pact'; add(g);
  for (const [ww, al, c] of [[1.3, .12, R[2]], [.85, .2, R[2]], [.45, .26, R[1]]]) column(g, x, y - hgt, w*ww*2, hgt, c, al*live);
  if (dark){ paint(g); for (let i = 0; i < 6; i++){ const ph = (now*.8 + i/6) % 1; part(g, 'smoke', x + Math.sin(i*2.1 + now)*w*.3, y - ph*hgt*.7, 2 + ph*2, R.concat([R[4]]), .5*live*(1 - ph), 0); } add(g); }
  else px(g, x - Math.max(.5, w*.1), y - hgt*.8, Math.max(1, r0(w*.2)), hgt*.8, R[0], .25*live*bell((C.k - C.W)*1.6));
  if (o.k === 'gold' || o.k === 'holyfire' || o.k === 'beacon' || o.k === 'verdict' || o.k === 'inquisitor') for (let i = 0; i < 3; i++){ const sx = x + (i - 1)*w*.8 + Math.sin(now + i)*2; line(g, sx - 10, y - hgt - 20, sx, y - 6, R[1], .18*live, 2); }      // god-rays slanting down
  ring(C, g, x, y, w0 + ease(u(C, C.W, 1))*Math.min(36, w0*2.6), (w0 + ease(u(C, C.W, 1))*Math.min(36, w0*2.6))*.47, R[1], live*.9, 1.2); glow(g, x, y - 6, Math.min(30, w0*1.8), R[1], .3*live);
  const pr = rand(C.f.seed + 5); for (let i = 0; i < Math.min(partCap(), r0(w0*1.2)); i++){ const ph = (C.k*1.4 + pr()) % 1; part(g, o.k === 'flame' || o.k === 'rage' || o.k === 'holyfire' || o.k === 'soul' || o.k === 'inquisitor' ? 'ember' : dark ? 'wisp' : 'mote', x + (pr() - .5)*w0*1.6, y - 4 - ph*hgt*.6, 1, R, live*(1 - ph), 0, i); }
  if (o.k === 'doom'){ const sy = y - 70 + Math.sin(now*3)*2; paint(g); px(g, x - 4, sy - 4, 8, 7, R[4], .8*live); add(g); px(g, x - 3, sy - 2, 2, 2, R[1], live); px(g, x + 1, sy - 2, 2, 2, R[1], live); px(g, x - 2, sy + 2, 4, 1, R[2], live); } };
/* erupt: what bursts up from the ground (spikes of ice, hallowed light, the sun's sigil, a black lotus, caltrops, souls
   torn up and drawn to the caster, plague fumes, a ring of fire) */
LAYERS.erupt = (C, o) => { const {g, R, now, el} = C, [x, y] = o.at === 't' ? [C.tx, C.ty] : [C.hx, C.hy]; C.I = Math.max(C.I, C.W + .1); const q = u(C, C.W, C.W + .3), live = 1 - u(C, .6, 1); if (q <= 0 || live <= 0) return;
  const pr = rand(C.f.seed + 9), rr = 26*Math.min(1.4, C.grand);
  if (o.k === 'ice'){ for (let i = 0; i < 10; i++){ const an = i/10*TAU + .2, d = rr*(.6 + (i % 3)*.15), bx = x + Math.cos(an)*d, by = y + Math.sin(an)*d*.47, h = (8 + (i % 4)*4)*ease(clamp(q*1.4 - (i % 3)*.1));
      add(g); poly(g, [[bx - 3, by], [bx, by - h], [bx + 3, by]], R[2], .75*live); poly(g, [[bx - 1, by], [bx, by - h], [bx + 1, by - 1]], R[0], .7*live); } glow(g, x, y - 6, rr, R[1], .2*live); return; }
  if (o.k === 'caltrops'){ paint(g); for (let i = 0; i < 12; i++){ const an = pr()*TAU, d = pr()*rr*.9, tq = clamp(q*1.5 - pr()*.4), bx = x + Math.cos(an)*d*tq, by = y + Math.sin(an)*d*.47*tq - Math.sin(tq*Math.PI)*10; px(g, bx - 1, by, 3, 1, '90,92,100', live); px(g, bx, by - 1, 1, 3, '150,154,166', live); } return; }
  if (o.k === 'souls'){ const tgts = C.run.foes.filter(f => f.alive && Math.hypot(f.x - C.caster.x, f.y - C.caster.y) < 9).slice(0, 6);
    tgts.forEach((f, i) => { const [fx2, fy2] = C.S(...C.P(f)), t = u(C, C.W + i*.05, C.W + .55 + i*.05); if (t <= 0 || t >= 1) return; const sx = fx2 + (C.hx - fx2)*ease(t), sy = fy2 - 16 - Math.sin(t*Math.PI)*30 + (C.hy - 20 - fy2 + 16)*ease(t);
      paint(g); ell(g, sx, sy, 3, 4, R[3], .5*live, 1, true); add(g); px(g, sx - 1, sy - 2, 1, 1, R[0], live); px(g, sx + 1, sy - 2, 1, 1, R[0], live); glow(g, sx, sy, 7, R[1], .4*live); for (let j = 1; j < 4; j++) part(g, 'mote', sx - (C.hx - fx2)*.04*j, sy + j*3, 1, R, live*(1 - j*.25), 0); }); return; }
  // a ground of its own: hallowed light, the sun's sigil, the lotus, plague fumes, a ring of fire
  const R2 = rr*(o.k === 'trial' ? 1.3 : 1)*ease(clamp(q*1.3)); add(g); ring(C, g, x, y, R2, R2*.47, R[1], .7*live, 1.2); ring(C, g, x, y, R2*.7, R2*.33, R[2], .4*live, 1); glow(g, x, y, R2, R[2], .18*live);
  if (o.k === 'hallow' || o.k === 'consecrate'){ for (let i = 0; i < 12; i++){ const an = i/12*TAU + now*.4; part(g, 'rune', x + Math.cos(an)*R2*.85, y + Math.sin(an)*R2*.4, 1, R, live, 0, i); }
    if (o.k === 'consecrate') for (let i = 0; i < 8; i++){ const an = i/8*TAU; line(g, x + Math.cos(an)*R2*.25, y + Math.sin(an)*R2*.12, x + Math.cos(an)*R2*.6, y + Math.sin(an)*R2*.28, R[1], .7*live, 1.5); }
    for (let i = 0; i < 12; i++){ const ph = (now*.7 + pr()) % 1; part(g, 'mote', x + (pr() - .5)*R2*1.6, y + (pr() - .5)*R2*.6 - ph*34, 1, R, live*(1 - ph), 0); } return; }
  if (o.k === 'lotus'){ for (let i = 0; i < 8; i++){ const an = i/8*TAU, l = 10*ease(clamp(q*1.5)); paint(g); poly(g, [[x, y - 4], [x + Math.cos(an - .25)*l, y - 4 + Math.sin(an - .25)*l*.5], [x + Math.cos(an)*l*1.3, y - 4 + Math.sin(an)*l*.65 - 3], [x + Math.cos(an + .25)*l, y - 4 + Math.sin(an + .25)*l*.5]], '30,26,38', .9*live); add(g); px(g, x + Math.cos(an)*l*1.2, y - 4 + Math.sin(an)*l*.6 - 3, 1, 1, R[1], live); }
    for (let i = 0; i < 12; i++){ const ph = (now*.5 + pr()) % 1; part(g, 'bubble', x + (pr() - .5)*30 + Math.sin(now + i)*3, y - 6 - ph*30, 1, R, live*(1 - ph), 0); } return; }
  if (o.k === 'plague'){ paint(g); for (let i = 0; i < 10; i++){ const ph = (now*.4 + pr()) % 1; part(g, 'smoke', x + (pr() - .5)*R2*1.4 + Math.sin(now + i)*4, y - 2 - ph*26, 2 + ph*2, R.concat([R[3]]), .55*live*(1 - ph), 0); } return; }
  if (o.k === 'trial') for (let i = 0; i < 8; i++){ const an = i/8*TAU + now*.3, bx = x + Math.cos(an)*R2*.9, by = y + Math.sin(an)*R2*.42, h = 10 + 6*Math.sin(now*9 + i); add(g); poly(g, [[bx - 3, by], [bx, by - h], [bx + 3, by]], R[2], .8*live); px(g, bx, by - h*.6, 1, 2, R[0], live); }
  else for (let i = 0; i < 10; i++){ const ph = (now*.6 + pr()) % 1; part(g, el.part, x + (pr() - .5)*R2*1.4, y - ph*24, 1, R, live*(1 - ph), -Math.PI/2, i); } };
/* rift: the ground split along a line, a glowing seam, slabs thrown up; a charge's trail of dust and hoof-struck sparks */
LAYERS.rift = (C, o) => { const {g, R, hx, hy, dir} = C, len = (o.len || 5)*30, q = u(C, C.W, C.W + .35), live = 1 - u(C, .6, 1); C.I = Math.max(C.I, C.W + .2); if (q <= 0 || live <= 0) return;
  const n = 10, ca = Math.cos(dir), sa = Math.sin(dir)*.5/Math.max(.3, Math.abs(Math.sin(dir)) || .5)*Math.abs(Math.sin(dir));
  for (let i = 0; i < n; i++){ const p0 = i/n, p1 = (i + 1)/n; if (p0 > q) break; const x0 = hx + ca*len*p0 + ((i*7) % 5 - 2)*2, y0 = hy + Math.sin(dir)*len*.55*p0, x1 = hx + ca*len*p1 + ((i*11) % 5 - 2)*2, y1 = hy + Math.sin(dir)*len*.55*p1;
    paint(g); line(g, x0, y0, x1, y1, '20,14,10', .7*live, 3); add(g); line(g, x0, y0, x1, y1, o.k === 'charge' ? R[0] : R[1], live, 1); glow(g, x1, y1, 6, R[1], .3*live);
    const up = bell(clamp((q - p0)*3)); if (o.k === 'charge'){ paint(g); part(g, 'smoke', x1, y1 - 3 - up*6, 2, R.concat(['150,130,110']), .6*live*up, 0); }
    else { paint(g); part(g, 'chunk', x1 - 1, y1 - 3 - up*12, 2, ELEM.earth.ramp, live, 0); part(g, 'chunk', x1 + 3, y1 - 2 - up*7, 1, ELEM.earth.ramp, live, 0); } } };
/* nova: a ring rolling out from the caster (frost shards and mist, a wind, rings of echo, the dawn's fire, holy light,
   red mist, sound, a wave of flame, thunder) */
LAYERS.nova = (C, o) => { const {g, R, now, el} = C, [x, y] = o.at === 't' ? [C.tx, C.ty] : [C.hx, C.hy], q = u(C, C.W, C.W + .45), live = 1 - u(C, .55, 1); C.I = Math.max(C.I, C.W + .12); if (q <= 0 || live <= 0) return;
  const Rr = (o.r || 44)*Math.min(1.35, .85 + .15*C.grand), r = 6 + ease(q)*Rr, a = (1 - q*.6)*live;
  add(g); if (C.big) ring(C, g, x, y, r, r*.47, R[1], .9*a); else { ell(g, x, y, r, r*.47, R[3], .35*a, 5); ell(g, x, y, r, r*.47, R[1], .9*a, 1.3); } if (o.k === 'sound' || o.k === 'echo'){ if (C.big) ring(C, g, x, y, r*.7, r*.33, R[2], .7*a); else { g.setLineDash([4, 3]); ell(g, x, y, r*.7, r*.33, R[2], .7*a, 1); g.setLineDash([]); } }
  const n = Math.min(partCap(), 14 + r0(C.grand*3)), pr = rand(C.f.seed + 2);
  for (let i = 0; i < n; i++){ const an = i/n*TAU + pr()*.2, rr = r*(.85 + pr()*.2), ppx = x + Math.cos(an)*rr, ppy = y + Math.sin(an)*rr*.47 - (o.k === 'fire' || o.k === 'dawn' ? pr()*8 : 0);
    const kind = o.k === 'frost' ? 'shard' : o.k === 'wind' ? 'streak' : o.k === 'echo' ? 'rune' : o.k === 'sound' ? 'note' : o.k === 'blood' ? 'drop' : o.k === 'thunder' ? 'arc' : o.k === 'holy' ? 'mote' : 'ember';
    part(g, kind, ppx, ppy, 1, R, a*(i % 3 ? .9 : .6), o.k === 'wind' ? an + Math.PI/2 : an, i); }
  if (o.k === 'fire' || o.k === 'dawn') for (let i = 0; i < 14; i++){ const an = i/14*TAU, bx = x + Math.cos(an)*r, by = y + Math.sin(an)*r*.47, h = 6 + 5*Math.sin(now*11 + i*1.7); poly(g, [[bx - 2.5, by], [bx, by - h], [bx + 2.5, by]], R[2], .7*a); px(g, bx, by - h*.5, 1, 2, R[0], a); }
  if (o.k === 'frost' || o.k === 'blood'){ paint(g); for (let i = 0; i < 8; i++){ const an = i/8*TAU + .4; part(g, 'smoke', x + Math.cos(an)*r*.7, y + Math.sin(an)*r*.33 - 3, 2, R.concat([o.k === 'frost' ? '200,226,246' : '120,20,30']), .4*a, 0); } }
  if (o.k === 'thunder' && q < .6){ for (let i = 0; i < 4; i++){ const an = i/4*TAU + C.f.seed; bolt(g, jag(x, y - 10, x + Math.cos(an)*r, y + Math.sin(an)*r*.47, 4, Math.floor(now*14) + i, 8), R, .7*live, .7); } }
  glow(g, x, y - 8, 14 + 10*bell(q), R[1], .35*live); };
/* burst: what blooms where a blow lands, in the element */
LAYERS.burst = (C, o) => { const {g, R, tx, ty, el} = C, q = u(C, C.I, C.I + .32), a = 1 - q; if (C.k < C.I || a <= 0) return; const y = ty - 14, B = (o.big ? 1.5 : o.small ? .7 : 1)*Math.min(1.3, C.grand), pr = rand(C.f.seed + 11);
  const kind = o.k === 'fire' || o.k === 'ignite' || o.k === 'dawn' ? 'ember' : o.k === 'shatter' || o.k === 'bone' ? 'shard' : o.k === 'blood' || o.k === 'crit' ? 'drop' : o.k === 'sound' ? 'note' : o.k === 'rite' ? 'rune' : o.k === 'steel' ? 'spark' : 'mote';
  const RR = o.k === 'bone' ? ['255,252,240', '232,226,206', '190,180,160', '120,112,100'] : o.k === 'shatter' ? ELEM.frost.ramp : R;
  for (let i = 0; i < Math.min(partCap(), r0(14*B)); i++){ const an = pr()*TAU, v = (8 + pr()*18)*B; part(g, kind, C.tx + Math.cos(an)*v*ease(q), y + Math.sin(an)*v*ease(q)*.7 + (kind === 'drop' || kind === 'shard' ? 18*q*q : -8*q), 1, RR, a, an, i); }
  if (o.k === 'fire'){ glow(g, C.tx, y, 22*B*a, R[2], .5*a); paint(g); for (let i = 0; i < 4; i++) part(g, 'smoke', C.tx + (i - 1.5)*6, y - 6 - q*16, 2 + q*3, R.concat([el.smoke]), .6*a, 0); }
  else if (o.k === 'ignite'){ add(g); for (let i = 0; i < 6; i++){ const bx = C.tx - 6 + i*2.4, h = 8 + 6*Math.sin(C.now*12 + i*1.9); poly(g, [[bx - 2, ty - 4], [bx, ty - 4 - h - 10*(1 - q)], [bx + 2, ty - 4]], R[2], .7*a); } }
  else if (o.k === 'holy' || o.k === 'purge'){ glow(g, C.tx, y, 18*B, R[1], .28*a); for (let i = 0; i < 10; i++){ const an = i/10*TAU; line(g, C.tx + Math.cos(an)*5*B, y + Math.sin(an)*4*B, C.tx + Math.cos(an)*(10 + q*18)*B, y + Math.sin(an)*(8 + q*12)*B, R[1], .5*a, i % 2 ? 1 : 2); }
    if (o.cross){ px(g, C.tx - 1, y - 9, 3, 18, R[0], a); px(g, C.tx - 6, y - 4, 13, 3, R[0], a); } if (o.k === 'purge') ring(C, g, C.tx, ty, 8 + ease(q)*34, (8 + ease(q)*34)*.47, R[1], a, 2); }
  else if (o.k === 'sound') for (let i = 0; i < 3; i++){ const rr = 6 + ((q*1.5 + i/3) % 1)*24; ring(C, g, C.tx, y, rr, rr*.7, R[2], a*.8, 1); }
  else glow(g, C.tx, y, 12*B, R[1], .4*a);
  if (o.ring) ring(C, g, C.tx, ty, 6 + ease(q)*22, (6 + ease(q)*22)*.47, R[1], a, 1.5); };
/* hex: a curse or a mark thrown on a foe: a glyph over its head (crosshair, a broken shield, a skull, an hourglass...),
   chevrons pointing DOWN under it, drips falling, a ring on the ground with its ticks turned in */
function glyph(g, x, y, k, R, a, now){ const X = r0(x), Y = r0(y), c = R[1], d = R[3]; add(g);
  switch (k){
    case 'crosshair': ell(g, X, Y, 6, 6, c, a, 1); px(g, X - 9, Y, 5, 1, c, a); px(g, X + 5, Y, 5, 1, c, a); px(g, X, Y - 9, 1, 5, c, a); px(g, X, Y + 5, 1, 5, c, a); px(g, X - 1, Y - 1, 3, 3, R[0], a); break;
    case 'brokenshield': poly(g, [[X - 6, Y - 6], [X + 6, Y - 6], [X + 6, Y + 1], [X, Y + 7], [X - 6, Y + 1]], c, a, 1.2); line(g, X - 1, Y - 6, X + 2, Y - 1, R[0], a, 1); line(g, X + 2, Y - 1, X - 2, Y + 3, R[0], a, 1); break;
    case 'skull': case 'skullcrack': paint(g); px(g, X - 4, Y - 5, 9, 7, d, .8*a); add(g); px(g, X - 4, Y - 5, 9, 1, c, a); px(g, X - 3, Y - 2, 2, 2, c, a); px(g, X + 1, Y - 2, 2, 2, c, a); px(g, X - 2, Y + 2, 5, 1, c, a); px(g, X - 2, Y + 3, 1, 1, c, a); px(g, X + 2, Y + 3, 1, 1, c, a); if (k === 'skullcrack') line(g, X, Y - 5, X + 2, Y + 1, R[0], a); break;
    case 'hourglass': px(g, X - 4, Y - 6, 9, 1, c, a); px(g, X - 4, Y + 6, 9, 1, c, a); poly(g, [[X - 3, Y - 5], [X + 4, Y - 5], [X + .5, Y], [X + 4, Y + 5], [X - 3, Y + 5], [X + .5, Y]], c, a, 1); px(g, X, Y + 2 + ((now*3) % 3), 1, 1, R[0], a); break;
    case 'heart': px(g, X - 3, Y - 3, 3, 3, c, a); px(g, X + 1, Y - 3, 3, 3, c, a); px(g, X - 4, Y - 1, 9, 2, c, a); px(g, X - 3, Y + 1, 7, 1, c, a); px(g, X - 2, Y + 2, 5, 1, c, a); px(g, X - 1, Y + 3, 3, 1, c, a); px(g, X, Y + 4, 1, 1, c, a); break;
    case 'paw': px(g, X - 2, Y, 5, 4, c, a); for (const dx of [-4, -1, 2, 5]) px(g, X + dx - 1, Y - 4 - (dx === -1 || dx === 2 ? 1 : 0), 2, 2, c, a); break;
    case 'x': line(g, X - 5, Y - 5, X + 5, Y + 5, c, a, 2); line(g, X + 5, Y - 5, X - 5, Y + 5, c, a, 2); px(g, X - 1, Y - 1, 3, 3, R[0], a); break;
    case 'antler': line(g, X, Y + 6, X, Y - 2, c, a); for (const s of [-1, 1]){ line(g, X, Y - 2, X + s*6, Y - 7, c, a); line(g, X + s*3, Y - 4, X + s*3, Y - 8, c, a); line(g, X + s*1, Y + 1, X + s*5, Y - 1, c, a); } break;
    case 'crownbreak': px(g, X - 6, Y, 13, 3, c, a); for (const dx of [-6, -1, 4]) px(g, X + dx, Y - 4, 2, 4, c, a); line(g, X - 2, Y - 4, X + 2, Y + 4, R[0], a, 1); break;
    case 'agony': case 'weak': case 'wither': case 'frail': { const n = k === 'agony' ? 5 : k === 'frail' ? 4 : 6; ell(g, X, Y, 6, 6, c, a, 1); for (let i = 0; i < n; i++){ const an = i/n*TAU + now*(k === 'agony' ? 1.5 : -.8); px(g, X + Math.cos(an)*6, Y + Math.sin(an)*6, 1, 1, R[0], a); line(g, X, Y, X + Math.cos(an)*4, Y + Math.sin(an)*4, c, a*.7); }
      if (k === 'weak'){ px(g, X - 3, Y - 1, 2, 1, R[0], a); px(g, X + 2, Y - 1, 2, 1, R[0], a); } break; }
    case 'discord': px(g, X - 3, Y + 1, 2, 2, c, a); px(g, X - 2, Y - 4, 1, 5, c, a); px(g, X + 2, Y + 2, 2, 2, c, a); px(g, X + 3, Y - 3, 1, 5, c, a); line(g, X - 5, Y + 4, X + 5, Y - 5, R[0], a); break;
    case 'brand': ell(g, X, Y, 5, 5, c, a, 1, true); for (let i = 0; i < 8; i++){ const an = i/8*TAU + now; line(g, X + Math.cos(an)*6, Y + Math.sin(an)*6, X + Math.cos(an)*9, Y + Math.sin(an)*9, c, a); } px(g, X - 1, Y - 1, 3, 3, R[0], a); break;
    default: ell(g, X, Y, 5, 5, c, a, 1); }
  glow(g, X, Y, 10, c, .3*a); }
LAYERS.hex = (C, o) => { const {g, R, now} = C; C.I = Math.max(C.I, C.W + .12); const q = u(C, C.W, C.W + .12), live = 1 - u(C, .65, 1); if (q <= 0 || live <= 0) return;
  const list = C.foes.length ? C.foes : [[C.tx, C.ty]];
  list.slice(0, 3).forEach(([x, y], j) => { const hy2 = y - 46 - (o.big ? 4 : 0), a = clamp(q*3)*live;
    if (q < 1 && j === 0){ add(g); line(g, C.hand[0], C.hand[1], C.hand[0] + (x - C.hand[0])*q, C.hand[1] + (hy2 - C.hand[1])*q, R[1], .8, 1.2); part(g, 'star', C.hand[0] + (x - C.hand[0])*q, C.hand[1] + (hy2 - C.hand[1])*q, 1, R, 1, 0); return; }
    glyph(g, x, hy2 + Math.sin(now*3 + j)*1.5, o.g, R, a*(o.flash && C.k < C.I + .1 ? 1 : .95), now);
    for (let i = 0; i < 2; i++){ const ph = (now*1.4 + i/2) % 1; chev(g, x, hy2 + 10 + ph*12, 3, R[2], a*(1 - ph), true); }      // chevrons pointing down: harm
    for (let i = 0; i < 3; i++){ const ph = (now*.9 + i/3 + j*.2) % 1; part(g, o.g === 'agony' || o.g === 'wither' ? 'wisp' : 'drop', x - 4 + i*4, hy2 + 8 + ph*24, 1, R, a*(1 - ph), Math.PI/2, i); }
    add(g); const rr = 12 + (1 - ease(clamp(q*2)))*12; ring(C, g, x, y, rr, rr*.47, R[2], .7*a, 1); for (let i = 0; i < 6; i++){ const an = i/6*TAU + now*.5, bx = x + Math.cos(an)*rr, by = y + Math.sin(an)*rr*.47; line(g, bx, by, bx - Math.cos(an)*3, by - Math.sin(an)*1.5, R[1], a); } }); };
/* bind: what holds a foe (a net of rope, a tomb of ice, stars of a stunning blow, a daze, sleep, a crust of frost, chains
   of souls rising from the floor) */
LAYERS.bind = (C, o) => { const {g, R, now} = C; C.I = Math.max(C.I, C.W + .2); const q = u(C, C.I - .05, C.I + .25), live = 1 - u(C, .7, 1); if (q <= 0 || live <= 0) return; const [x, y] = [C.tx, C.ty], a = live;
  if (o.k === 'ice' || o.k === 'frost'){ const up = ease(q)*(o.k === 'ice' ? 1 : .55); add(g); poly(g, [[x - 11, y + 1], [x - 12, y - 30*up], [x - 3, y - 38*up], [x + 10, y - 33*up], [x + 12, y + 1]], R[2], .35*a); poly(g, [[x - 11, y + 1], [x - 12, y - 30*up], [x - 3, y - 38*up], [x + 10, y - 33*up], [x + 12, y + 1]], R[0], .8*a, 1);
    px(g, x - 9, y - 28*up, 2, 20*up, R[0], .55*a); if (q < .5) for (let i = 0; i < 6; i++) part(g, 'shard', x + (C.rnd() - .5)*24, y - C.rnd()*30, 1, R, a, C.rnd()*TAU); return; }
  if (o.k === 'rope' || o.k === 'soulchains'){ for (let i = 0; i < 3; i++){ const rr = 10 - i*2 + (1 - ease(q))*14, yy = y - 4 - i*6; paint(g); ell(g, x, yy, rr, rr*.42, o.k === 'rope' ? '130,96,56' : R[3], a, 2); add(g); ell(g, x, yy, rr, rr*.42, R[1], .6*a, 1); }
    if (o.k === 'soulchains') for (let i = 0; i < 4; i++){ const an = i/4*TAU + .4, bx = x + Math.cos(an)*16, by = y + Math.sin(an)*7; for (let j = 0; j < 5; j++){ const t = j/5*ease(q); px(g, bx + (x - bx)*t, by + (y - 14 - by)*t, 2, 2, R[1], a*(j % 2 ? .6 : 1)); } } return; }
  if (o.k === 'sleep'){ for (let i = 0; i < 3; i++){ const ph = (now*.6 + i/3) % 1, zx = x + 4 + ph*10, zy = y - 34 - ph*16, s = 2 + i; add(g); line(g, zx, zy, zx + s, zy, R[1], a*(1 - ph)); line(g, zx + s, zy, zx, zy + s, R[1], a*(1 - ph)); line(g, zx, zy + s, zx + s, zy + s, R[1], a*(1 - ph)); } return; }
  for (let i = 0; i < 4; i++){ const an = now*5 + i/4*TAU; part(g, 'star', x + Math.cos(an)*8, y - 38 + Math.sin(an)*2.5, 0, o.k === 'stars' ? ELEM.holy.ramp : ELEM.holy.ramp, a, 0); }
  if (o.k === 'stars' && q < .6) glow(g, x, y - 16, 16, R[1], .45*(1 - q)); };
/* vortex: a black sun drawing foes in, a gate of fire opening on the floor, an eclipse */
LAYERS.vortex = (C, o) => { const {g, R, now} = C, [x, y] = o.k === 'gate' || o.k === 'gate2' ? [C.hx + C.fc*18, C.hy + 4] : [C.tx, C.ty - 14]; C.I = Math.max(C.I, C.W + .2); const q = u(C, C.W, C.W + .3), live = 1 - u(C, .7, 1); if (q <= 0 || live <= 0) return;
  if (o.k === 'gate' || o.k === 'gate2'){ const rr = 16*ease(q)*Math.min(1.3, C.grand); paint(g); ell(g, x, y, rr, rr*.45, '16,8,10', .9*live, 1, true); add(g); ring(C, g, x, y, rr, rr*.45, R[1], live, 2); ring(C, g, x, y, rr*.7, rr*.32, R[2], .6*live, 1);
    for (let i = 0; i < 10; i++){ const an = i/10*TAU + now*2; part(g, 'ember', x + Math.cos(an)*rr, y + Math.sin(an)*rr*.45 - 2, 1, R, live, 0); } for (let i = 0; i < 6; i++){ const ph = (now + i/6) % 1; part(g, 'ember', x + (C.rnd() - .5)*rr, y - ph*30, 1, R, live*(1 - ph), 0); } glow(g, x, y - 6, rr*1.2, R[2], .35*live); return; }
  const R0 = 46*Math.min(1.3, C.grand)*(1 - (C.k - C.W)*.3);
  for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 8; i++){ const t = i/8, an = arm/3*TAU + t*4 + now*3, rr = R0*(1 - t); part(g, 'mote', x + Math.cos(an)*rr, y + Math.sin(an)*rr*.5, 1, R, live*(1 - t*.6)*ease(q), 0); }
  if (o.k === 'eclipse'){ add(g); ell(g, x, y - 26, 10*ease(q), 10*ease(q), R[1], .9*live, 1, true); glow(g, x, y - 26, 22, R[1], .45*live); paint(g); ell(g, x + 6 - 6*ease(q), y - 27, 9*ease(q), 9*ease(q), '12,12,10', .95*live, 1, true); return; }
  add(g); const sr = (11 + 2*Math.sin(now*9))*ease(q); for (let i = 0; i < 16; i++){ const an = i/16*TAU + now*.8; line(g, x + Math.cos(an)*sr, y + Math.sin(an)*sr, x + Math.cos(an)*(sr + 4 + 3*Math.sin(now*7 + i)), y + Math.sin(an)*(sr + 4 + 3*Math.sin(now*7 + i)), R[1], .7*live, 1); }      // its corona
  ring(C, g, x, y, sr + 1, sr + 1, R[1], live, 2); glow(g, x, y, 28, R[2], .4*live); add(g); paint(g); ell(g, x, y, sr, sr, '10,4,20', .95*live, 1, true); };
/* still: time held (a clock on the floor, the dust stopped), terror (eyes over every foe, a dark wave), the siren's song,
   winter's storm, a lullaby */
LAYERS.still = (C, o) => { const {g, R, now, hx, hy} = C; C.I = Math.max(C.I, C.W + .15); const q = u(C, C.W, C.W + .4), live = 1 - u(C, .7, 1); if (q <= 0 || live <= 0) return; const r = 20 + ease(q)*70*Math.min(1.2, C.grand), a = live;
  add(g); if (o.k !== 'terror' && o.k !== 'lullaby') ring(C, g, hx, hy, r, r*.47, R[1], .7*a*(1 - q*.5), 2);      // (iq-m5-137: terror and a lullaby have no ring of their own on the floor)
  if (o.k === 'clock'){ for (let i = 0; i < 12; i++){ const an = i/12*TAU; px(g, hx + Math.cos(an)*r*.92, hy + Math.sin(an)*r*.43, 2, 1, R[0], a); } const hand = q < .5 ? q*TAU*3 : TAU*1.5; line(g, hx, hy, hx + Math.cos(hand - 1.57)*r*.6, hy + Math.sin(hand - 1.57)*r*.28, R[1], a, 1.5); line(g, hx, hy, hx + r*.35, hy, R[1], a, 1.5); }
  if (o.k === 'winter') for (let i = 0; i < 24; i++){ const ph = (now*.5 + i/24) % 1, an = i*2.4 + now*.6; part(g, 'flake', hx + Math.cos(an)*r*ph, hy - 30 + Math.sin(an)*r*.4*ph + ph*30, 1, R, a*(1 - ph*.5), 0); }
  if (o.k === 'siren') for (let i = 0; i < 3; i++){ const rr = ((q*1.4 + i/3) % 1)*r; if (C.big) ring(C, g, hx, hy - 6, rr, rr*.47, R[1], a*.7); else { g.setLineDash([3, 3]); ell(g, hx, hy - 6, rr, rr*.47, R[1], a*.7, 1.5); g.setLineDash([]); } }
  for (const [x, y] of C.run.foes.filter(f => f.alive && Math.hypot(f.x - C.caster.x, f.y - C.caster.y) < 8).slice(0, 6).map(f => C.S(...C.P(f)))){
    if (o.k === 'terror'){ paint(g); ell(g, x, y - 40, 6, 4, '16,10,24', .8*a, 1, true); add(g); px(g, x - 3, y - 41, 2, 2, R[0], a); px(g, x + 2, y - 41, 2, 2, R[0], a); for (let i = 0; i < 2; i++){ const ph = (now*1.4 + i/2) % 1; chev(g, x, y - 32 + ph*10, 3, R[1], a*(1 - ph), true); } }
    else if (o.k === 'lullaby' || o.k === 'siren'){ part(g, 'note', x + Math.sin(now*2 + x)*4, y - 40 - ((now*.5) % 1)*8, 1, R, a, 0); }
    else for (let i = 0; i < 5; i++) part(g, o.k === 'winter' ? 'flake' : 'mote', x - 8 + i*4, y - 8 - (i % 2)*16, 1, R, a, 0);
    add(g); if (C.big) glow(g, x, y - 14, 14, R[1], .2*a); else ell(g, x, y - 14, 9, 14, R[1], .35*a, 1); }
  if (q < .35 && o.k !== 'lullaby') glow(g, hx, hy - 20, 30, R[1], .3*(1 - q/.35)); };
/* shell: a ward (a friend's): iron, a honeycomb of arcane, gold, a rampart of stone, a dome, mercy, the divine bubble, the
   red shell of fury, a shadow ward, the deep's eye, a tower shield, a line of spears, a bastion, feathers, foresight */
const SHELL_SHAPE = {hex: 'hex', foresight: 'hex', faith: 'kite', sacred: 'kite', divine: 'round', iron: 'box', gold: 'box', shadow: 'ragged', deep: 'ragged', feathers: 'wings', undying: 'flame', deathless: 'flame'};
LAYERS.shell = (C, o) => { const {g, R, now} = C; C.I = Math.max(C.I, C.W + .06); const q = u(C, C.W, C.W + .2), live = 1 - u(C, .7, 1); if (q <= 0 || live <= 0) return;
  const FR = C.FR, list = o.who === 'party' ? (C.allies.length ? C.allies : [[C.hx, C.hy]]) : o.who === 't' ? [[C.tx, C.ty]] : [[C.hx, C.hy]];
  if (o.k === 'dome' || o.k === 'rampart' || o.k === 'bastion'){ const x = C.hx, y = C.hy, R0 = (o.k === 'dome' ? 40 : 46)*ease(q);
    if (o.k === 'dome'){ add(g); g.beginPath(); g.ellipse(x, y - 4, R0, R0*.78, 0, Math.PI, TAU); g.ellipse(x, y - 4, R0, R0*.42, 0, 0, Math.PI); g.fillStyle = rgba(R[1], .1*live); g.fill(); g.strokeStyle = rgba(R[1], .85*live); g.lineWidth = 1.4; g.stroke();
      for (let i = 0; i < 5; i++){ const an = Math.PI + i/4*Math.PI; line(g, x + Math.cos(an)*R0, y - 4 + Math.sin(an)*R0*.78, x, y - 4 - R0*.78, R[2], .3*live); } }
    else { paint(g); for (let i = -4; i <= 4; i++){ const an = -Math.PI/2 + i*.32, bx = x + Math.cos(an + Math.PI/2)*R0*.9*(i/4 >= 0 ? 1 : 1), by = y + 10 - Math.abs(i)*1.6, rise = clamp(q*3 - Math.abs(i)*.2), h = (o.k === 'bastion' ? 20 : 14)*rise;
      const X = r0(x + i*9 - 4); px(g, X, by - h, 8, h, o.k === 'bastion' ? '120,150,190' : '170,158,134', .6*live); add(g); px(g, X, by - h, 8, 1, R[0], .8*live); px(g, X + 7, by - h + 1, 1, h - 1, R[3], .4*live); if (o.k === 'bastion' && i % 2 === 0) px(g, X + 2, by - h - 3, 4, 3, R[1], .5*live); } } return; }
  list.forEach(([x, y]) => { const r = (o.k === 'tower' || o.k === 'line' ? 14 : 15)*(.8 + .2*ease(q)) + 2*Math.sin(q*9)*(1 - q), cy = y - 14, a = clamp(q*4)*live;
    if (o.k === 'tower' || o.k === 'line'){ const sx = x + C.fc*9; paint(g); poly(g, [[sx - 5, cy - 12], [sx + 5, cy - 12], [sx + 5, cy + 8], [sx, cy + 12], [sx - 5, cy + 8]], '110,120,140', .85*a); add(g); poly(g, [[sx - 5, cy - 12], [sx + 5, cy - 12], [sx + 5, cy + 8], [sx, cy + 12], [sx - 5, cy + 8]], R[0], a, 1); px(g, sx - 1, cy - 10, 2, 20, R[1], .6*a);
      if (o.k === 'line') for (let i = -1; i <= 1; i++) line(g, sx + 6, cy + i*5, sx + 18, cy + i*5 - 4, '200,206,220', .8*a); return; }
    const tint = /shadow|deep/.test(o.k) ? R : /undying|deathless/.test(o.k) ? R : C.theirs ? FR : o.k === 'iron' || o.k === 'hex' ? R : FR;
    const shp = SHELL_SHAPE[o.k] || 'round', path = () => { g.beginPath();      // (iq-m5-137: each ward its own outline: a bubble, a hexagon, a kite shield, an iron box, ragged dark, folded wings, a flame)
      if (shp === 'round') g.ellipse(x, cy, r, r*1.08, 0, 0, TAU);
      else { const P2 = shp === 'hex' ? [0, 1, 2, 3, 4, 5].map(i => [x + Math.cos(i/6*TAU + Math.PI/6)*r*1.05, cy + Math.sin(i/6*TAU + Math.PI/6)*r*1.1])
        : shp === 'kite' ? [[x, cy - r*1.15], [x + r, cy - r*.45], [x + r*.75, cy + r*.55], [x, cy + r*1.15], [x - r*.75, cy + r*.55], [x - r, cy - r*.45]]
        : shp === 'box' ? [[x - r*.9, cy - r], [x + r*.9, cy - r], [x + r, cy - r*.85], [x + r, cy + r*.9], [x + r*.9, cy + r], [x - r*.9, cy + r], [x - r, cy + r*.9], [x - r, cy - r*.85]]
        : shp === 'flame' ? Array.from({length: 10}, (_, i) => { const an = i/10*TAU - Math.PI/2, k2 = i % 2 ? .78 : 1.08 + .1*Math.sin(now*9 + i); return [x + Math.cos(an)*r*k2, cy + Math.sin(an)*r*k2*1.12 - (Math.sin(an) < -.5 ? 4 : 0)]; })
        : shp === 'wings' ? [[x, cy - r*.4], [x + r*1.3, cy - r*1.2], [x + r*1.1, cy + r*.3], [x + r*.4, cy + r*1.05], [x, cy + r*.6], [x - r*.4, cy + r*1.05], [x - r*1.1, cy + r*.3], [x - r*1.3, cy - r*1.2]]
        : Array.from({length: 14}, (_, i) => { const an = i/14*TAU, k2 = 1 + .16*Math.sin(i*2.7 + now*5); return [x + Math.cos(an)*r*k2, cy + Math.sin(an)*r*k2*1.08]; });
        P2.forEach(([px2, py2], i) => i ? g.lineTo(px2, py2) : g.moveTo(px2, py2)); g.closePath(); } };
    add(g); if (shp === 'round'){ g.fillStyle = rgba(tint[1], .1*a); path(); g.fill(); } g.strokeStyle = rgba(tint[1], .9*a); g.lineWidth = shp === 'round' ? 1.4 : 2; path(); g.stroke();
    if (shp === 'round'){ line(g, x - r*.5, cy - r*.75, x - r*.15, cy - r*.95, '255,255,255', .6*a); const sw = (now*1.3) % 1; ell(g, x, cy, Math.max(1, r*Math.abs(Math.cos(sw*Math.PI))), r*1.08, tint[2], .3*a, 1); }
    if (o.k === 'hex' || o.k === 'foresight') for (let i = 0; i < 7; i++){ const an = i/7*TAU + now*.6, hx2 = x + Math.cos(an)*r*.65, hy2 = cy + Math.sin(an)*r*.7; g.strokeStyle = rgba(tint[0], .7*a); g.lineWidth = 1; g.beginPath(); for (let s = 0; s <= 6; s++){ const b = s/6*TAU; s ? g.lineTo(hx2 + Math.cos(b)*2.5, hy2 + Math.sin(b)*2.5) : g.moveTo(hx2 + 2.5, hy2); } g.stroke(); }
    if (o.k === 'iron' || o.k === 'gold' || o.k === 'faith') for (let i = 0; i < 8; i++){ const an = i/8*TAU + now*.4; px(g, x + Math.cos(an)*r, cy + Math.sin(an)*r*1.08, 2, 2, tint[0], a); }
    if (o.k === 'divine' || o.k === 'sacred'){ px(g, x - 1, cy - r - 8, 3, 9, tint[0], a); px(g, x - 4, cy - r - 5, 9, 3, tint[0], a); }
    if (o.k === 'feathers' || o.k === 'mercy') for (let i = 0; i < 6; i++){ const ph = (now*.5 + i/6) % 1, an = i/6*TAU; part(g, 'feather', x + Math.cos(an)*r*.9, cy - r + ph*r*2, 1, FR, a*(1 - ph), 0); }
    if (o.k === 'shadow' || o.k === 'deep'){ paint(g); for (let i = 0; i < 6; i++){ const an = i/6*TAU + now; g.strokeStyle = rgba(R[4], .6*a); g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(an)*r, cy + Math.sin(an)*r); g.quadraticCurveTo(x + Math.cos(an + .5)*(r + 6), cy + Math.sin(an + .5)*(r + 6), x + Math.cos(an + .8)*(r + 2), cy + Math.sin(an + .8)*(r + 2)); g.stroke(); }
      if (o.k === 'deep'){ add(g); ell(g, x, cy - r - 6, 4, 2, R[1], a, 1, true); px(g, x, cy - r - 7, 1, 2, '10,6,16', a); } }
    if (o.k === 'undying' || o.k === 'deathless') for (let i = 0; i < 10; i++){ const ph = (now*1.3 + i/10) % 1; part(g, 'ember', x - r + (i*7) % (r*2), cy + r - ph*r*2.2, 1, R, a*(1 - ph), 0); }
    if (q < .3) ring(C, g, x, y, 6 + q/.3*22, (6 + q/.3*22)*.47, tint[1], 1 - q/.3, 1.2); }); };
/* bloom: a heal (light coming down onto each friend, the element's motes going up off them, the plus over them) */
LAYERS.bloom = (C, o) => { const {g, now} = C; C.I = Math.max(C.I, C.W + .08); const q = u(C, C.W, C.W + .5), live = 1 - u(C, .7, 1); if (q <= 0 || live <= 0) return;
  const R = o.k === 'leaf' || o.k === 'hymn' || o.k === 'chorus2' ? ELEM.nature.ramp : o.k === 'blood' ? ELEM.blood.ramp : o.k === 'song' || o.k === 'chorus' ? ELEM.song.ramp : o.k === 'dawn' || o.k === 'ember' ? ELEM.dawn.ramp : C.theirs ? C.FR : ELEM.holy.ramp;
  const list = o.who === 'party' ? (C.allies.length ? C.allies : [[C.hx, C.hy]]) : o.who === 'self' ? [[C.hx, C.hy]] : [[C.tx, C.ty]];
  list.forEach(([x, y], j) => { const a = bell(clamp(q*1.2 - j*.05))*live + (q > .8 ? .2*live : 0); add(g);
    if (o.k === 'holy' || o.k === 'hands' || o.k === 'choir') column(g, x, y - 70, 10, 70, R[1], .2*a);      // light coming down (a prayer's; iq-m5-137: a song mends in rings of notes, the dawn in a sunburst at the feet, the wild in a ring of leaves)
    else if (o.k === 'song' || o.k === 'chorus') for (let i = 0; i < 2; i++){ const t = (q*1.6 + i*.5) % 1; ring(C, g, x, y - 16, 6 + t*14, (6 + t*14)*.8, R[1], .5*a*(1 - t), 1); }
    else if (o.k === 'dawn' || o.k === 'ember') for (let i = 0; i < 7; i++){ const an = Math.PI + (i + .5)/7*Math.PI; line(g, x + Math.cos(an)*5, y + Math.sin(an)*3, x + Math.cos(an)*(9 + 8*a), y + Math.sin(an)*(6 + 6*a), R[1], .7*a, 1); }
    else ring(C, g, x, y, 10 + 4*a, 4.5 + 2*a, R[1], .5*a, 1);
    const pr = rand(C.f.seed + j*5), pk = o.k === 'leaf' || o.k === 'hymn' || o.k === 'chorus2' ? 'leaf' : o.k === 'song' || o.k === 'chorus' || o.k === 'choir' ? 'note' : o.k === 'blood' ? 'drop' : o.k === 'dawn' || o.k === 'ember' ? 'ember' : o.k === 'hands' ? 'feather' : 'mote';
    for (let i = 0; i < 6; i++){ const ph = (q*1.2 + pr()) % 1; part(g, pk, x + (pr() - .5)*16 + Math.sin(now*2 + i)*2, y - 2 - ph*34, 1, R, a*(1 - ph), -Math.PI/2, i); }
    glow(g, x, y - 14, 14, R[1], .35*a); }); };
/* surge: a strength on the friends (each its own: a horn's rings, iron, a banner's gold, the wind, a clock's hands, a halo,
   the aegis, lamplight, a roar's embers, notes, stars...) rising through them */
const SURGE = {horn: ['holy', 'ring'], iron: ['steel', 'plate'], banner: ['holy', 'mote'], roar: ['holy', 'ember'], wind: ['wind', 'streak'], clock: ['arcane', 'clock'], halo: ['holy', 'halo'], aegis: ['holy', 'plate'],
  lantern: ['holy', 'lamp'], oath: ['dawn', 'mote'], rage: ['fire', 'ember'], frenzy: ['blood', 'drop'], thirst: ['blood', 'drop'], thirst2: ['blood', 'drop'], fiend: ['fel', 'ember'], pact: ['blood', 'wisp'],
  song: ['song', 'note'], anthem: ['holy', 'note'], inspire: ['song', 'feather'], legend: ['holy', 'rune'], epic: ['fire', 'note'], vengeance: ['blood', 'ember'], veil: ['moon', 'star'], warbanner: ['blood', 'mote'],
  press: ['fire', 'streak'], redthirst: ['blood', 'wisp'], feed: ['arcane', 'drop'], drum: ['fire', 'ring'], saga: ['holy', 'rune']};
LAYERS.surge = (C, o) => { const {g, now} = C; C.I = Math.max(C.I, C.W + .1); const q = u(C, C.W, C.W + .6), live = 1 - u(C, .72, 1); if (q <= 0 || live <= 0) return;
  const [el, pk] = SURGE[o.k] || ['holy', 'mote'], R = C.theirs ? C.FR : ELEM[el].ramp;
  let list = o.who === 'self' ? [[C.hx, C.hy]] : C.allies.length ? C.allies : [[C.hx, C.hy]];
  if (o.who === 'fiend') list = [[C.hx - 12*C.fc, C.hy - 6]];
  list.forEach(([x, y], j) => { const a = live*clamp(q*3 - j*.1), pr = rand(C.f.seed + j); add(g);
    if (pk === 'ring' || pk === 'clock') for (let i = 0; i < 3; i++){ const ph = (q*1.5 + i/3) % 1; ring(C, g, x, y - ph*28, 9 - ph*3, (9 - ph*3)*.4, R[1], a*(1 - ph), 1); }
    if (pk === 'halo') { ell(g, x, y - 38 + Math.sin(now*3)*1, 6, 2, R[1], a, 1.4); glow(g, x, y - 38, 8, R[1], .4*a); }
    if (pk === 'plate') for (let i = 0; i < 4; i++){ const an = i/4*TAU + now*1.5, bx = x + Math.cos(an)*10, by = y - 14 + Math.sin(an)*4; px(g, bx - 1, by - 2, 3, 4, R[1], a); px(g, bx - 1, by - 2, 1, 4, R[0], a); }
    if (pk === 'lamp'){ const lx = x + 8, ly = y - 32 - Math.sin(now*3)*2; glow(g, lx, ly, 14, R[1], .45*a); px(g, lx - 2, ly - 3, 5, 6, R[0], a); px(g, lx - 1, ly - 1, 3, 3, R[1], a); }
    for (let i = 0; i < 5; i++){ const ph = (q*1.1 + pr()) % 1; part(g, pk === 'ring' || pk === 'plate' || pk === 'halo' || pk === 'lamp' || pk === 'clock' ? 'mote' : pk, x + (pr() - .5)*14, y - 2 - ph*32, 1, R, a*(1 - ph), pk === 'streak' ? -Math.PI/2 + .4 : 0, i); }
    glow(g, x, y - 16, 12, R[1], .25*a); }); };
/* emblem: a great sign over the caster or the target, built and lit (a banner, a gauntlet, a lion, a crown, the moon, the
   world-tree, an hourglass, a clock, a rune, the scales, the aegis, an open hand, a lantern, a sword in the sun, a winged
   skull, a war horn, a quill, a book, a lyre, a war banner, a drum, a runestone) */
function emblemArt(g, k, x, y, R, a, now){ const X = r0(x), Y = r0(y), [c0, c1, c2, c3] = R, P = (dx, dy, w, h, c, al) => px(g, X + dx, Y + dy, w, h, c, a*(al == null ? 1 : al));
  paint(g);
  switch (k){
    case 'banner': case 'warbanner': P(-1, -14, 2, 28, '90,64,40'); P(-2, -16, 4, 2, c1); add(g); for (let i = 0; i < 12; i++){ const wv = r0(Math.sin(now*6 + i*.7)*1.2); P(1 + i, -13 + wv, 1, 12 - (i > 9 ? i - 9 : 0), i % 4 === 3 ? c0 : k === 'warbanner' ? c2 : c1); } P(5, -9, 3, 3, c0); break;
    case 'gauntlet': P(-4, -6, 9, 10, c3); add(g); P(-4, -6, 9, 2, c1); for (let i = 0; i < 4; i++) P(-4 + i*2, -10, 2, 4, c1); P(-6, -3, 2, 4, c2); P(-3, -4, 1, 7, c0, .7); break;
    case 'lion': P(-7, -8, 14, 14, c3); add(g); for (let i = 0; i < 10; i++){ const an = i/10*TAU; P(r0(Math.cos(an)*7) - 1, r0(Math.sin(an)*7) - 1, 2, 2, c2); } P(-4, -5, 8, 9, c1); P(-3, -3, 2, 1, '40,20,10'); P(1, -3, 2, 1, '40,20,10'); P(-1, 0, 2, 2, c3); P(-2, 3, 4, 1, c3); break;
    case 'crown': add(g); P(-7, 0, 14, 4, c1); for (const dx of [-7, -1, 5]){ P(dx, -5, 2, 5, c1); P(dx, -6, 2, 1, c0); } P(-1, 1, 2, 2, '220,60,70'); P(-6, 0, 12, 1, c0); break;
    case 'moon': add(g); ell(g, X, Y, 8, 8, c1, a, 1, true); paint(g); ell(g, X + 4, Y - 2, 7, 7, '18,16,40', a*.95, 1, true); add(g); glow(g, X, Y, 18, c1, .4*a); break;
    case 'tree': P(-1, -2, 3, 14, '96,70,44'); for (let i = 0; i < 9; i++){ const an = i/9*TAU; add(g); P(r0(Math.cos(an)*8) - 2, r0(Math.sin(an)*5) - 8, 4, 3, i % 2 ? c1 : c2); } add(g); glow(g, X, Y - 8, 16, c1, .4*a); break;
    case 'hourglass': P(-5, -8, 11, 2, '120,90,60'); P(-5, 7, 11, 2, '120,90,60'); add(g); poly(g, [[X - 4, Y - 6], [X + 5, Y - 6], [X + .5, Y], [X + 5, Y + 7], [X - 4, Y + 7], [X + .5, Y]], c1, a*.8); P(0, 2 + r0((now*4) % 4), 1, 1, c0); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P(s*(7 + i*2) - (s < 0 ? 2 : 0), -4 + i*2, 2, 1, c0, .8); break;
    case 'clock': add(g); ell(g, X, Y, 9, 9, c1, a, 1.5); for (let i = 0; i < 12; i++){ const an = i/12*TAU; P(r0(Math.cos(an)*7), r0(Math.sin(an)*7), 1, 1, c0); } line(g, X, Y, X + Math.cos(now*2 - 1.57)*7, Y + Math.sin(now*2 - 1.57)*7, c0, a); line(g, X, Y, X + 4, Y, c0, a); break;
    case 'rune': add(g); poly(g, [[X, Y - 9], [X + 7, Y], [X, Y + 9], [X - 7, Y]], c2, a*.6); poly(g, [[X, Y - 9], [X + 7, Y], [X, Y + 9], [X - 7, Y]], c1, a, 1); part(g, 'rune', X, Y, 1, R, a, 0, 3); break;
    case 'scales': add(g); const tl = Math.sin(now*3)*2; line(g, X - 11, Y - 6 + tl, X + 11, Y - 6 - tl, c1, a, 1.2); line(g, X, Y - 12, X, Y + 8, c1, a, 1.2); P(-4, 8, 9, 2, c1); for (const s of [-1, 1]){ g.strokeStyle = rgba(c1, a); g.beginPath(); g.arc(X + s*11, Y - 2 - s*tl, 4, 0, Math.PI); g.stroke(); } break;
    case 'aegis': add(g); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(g, X + s*5, Y - 4 + i*2, X + s*(14 - i*2), Y - 10 + i*4, c1, a*(1 - i*.15)); paint(g); poly(g, [[X - 5, Y - 7], [X + 5, Y - 7], [X + 5, Y + 2], [X, Y + 8], [X - 5, Y + 2]], '120,150,200', a); add(g); poly(g, [[X - 5, Y - 7], [X + 5, Y - 7], [X + 5, Y + 2], [X, Y + 8], [X - 5, Y + 2]], c0, a, 1); break;
    case 'hand': add(g); for (let i = 0; i < 4; i++) P(-5 + i*3, -10, 2, 8, c1); P(-6, -3, 12, 8, c1); P(6, -5, 2, 4, c1); P(-5, -2, 10, 1, c0); for (let i = 0; i < 3; i++) line(g, X - 4 + i*4, Y + 6, X - 10 + i*10, Y + 40, c1, .25*a); break;
    case 'lantern': P(-3, -9, 7, 2, '80,60,40'); P(0, -12, 1, 3, '80,60,40'); add(g); P(-3, -7, 7, 10, c0); P(-2, -5, 5, 6, c1); P(-3, 3, 7, 2, '120,90,60'); glow(g, X, Y - 2, 18, c1, .45*a); break;
    case 'sunsword': add(g); ell(g, X, Y - 2, 8, 8, c2, a*.5, 1, true); for (let i = 0; i < 12; i++){ const an = i/12*TAU; line(g, X + Math.cos(an)*9, Y - 2 + Math.sin(an)*9, X + Math.cos(an)*12, Y - 2 + Math.sin(an)*12, c1, a); } P(-1, -14, 3, 22, c0); P(-4, 4, 9, 2, c2); break;
    case 'skullwings': add(g); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(g, X + s*4, Y - 2 + i*2, X + s*(14 - i*2), Y - 8 + i*4, c1, a*(1 - i*.15)); paint(g); P(-4, -5, 9, 8, '230,224,210'); P(-3, -2, 2, 2, c3); P(2, -2, 2, 2, c3); P(-2, 3, 5, 2, '200,194,180'); add(g); P(-3, -2, 2, 2, c1); P(2, -2, 2, 2, c1); break;
    case 'horn': P(-8, -2, 4, 4, '200,170,110'); poly(g, [[X - 5, Y - 2], [X + 6, Y - 7], [X + 9, Y - 2], [X + 6, Y + 3], [X - 5, Y + 2]], '220,190,120', a); add(g); for (let i = 0; i < 3; i++){ const ph = (now*1.5 + i/3) % 1; g.strokeStyle = rgba(c1, a*(1 - ph)); g.beginPath(); g.arc(X + 10, Y - 2, 4 + ph*12, -.8, .8); g.stroke(); } break;
    case 'quill': P(-1, -2, 2, 12, '200,190,170'); add(g); poly(g, [[X, Y - 12], [X + 6, Y - 4], [X + 1, Y + 4], [X - 2, Y - 4]], c1, a); P(0, -10, 1, 12, c0); break;
    case 'book': P(-8, -6, 16, 11, '110,60,40'); add(g); P(-7, -6, 7, 10, c0); P(1, -6, 7, 10, c0); P(0, -6, 1, 11, c2); for (let i = 0; i < 3; i++){ P(-6, -4 + i*3, 5, 1, c2, .7); P(2, -4 + i*3, 5, 1, c2, .7); } glow(g, X, Y - 2, 16, c1, .4*a); break;
    case 'lyre': add(g); g.strokeStyle = rgba(c1, a); g.lineWidth = 1.5; g.beginPath(); g.moveTo(X - 6, Y - 10); g.quadraticCurveTo(X - 9, Y + 4, X, Y + 6); g.quadraticCurveTo(X + 9, Y + 4, X + 6, Y - 10); g.stroke(); P(-6, -9, 13, 1, c1); for (let i = 0; i < 4; i++) P(-3 + i*2, -8, 1, 13, c0, .6); break;
    case 'drum': P(-7, -4, 14, 9, '150,70,40'); add(g); ell(g, X, Y - 4, 7, 2.5, c0, a, 1, true); for (let i = 0; i < 4; i++) line(g, X - 7 + i*4, Y - 3, X - 5 + i*4, Y + 5, c1, a); for (let i = 0; i < 3; i++){ const ph = (now*2 + i/3) % 1; ell(g, X, Y - 4, 7 + ph*14, (7 + ph*14)*.4, c1, a*(1 - ph), 1); } break;
    case 'runestone': P(-5, -10, 10, 18, '120,124,130'); P(-5, -10, 3, 18, '160,164,170'); add(g); for (let i = 0; i < 4; i++) part(g, 'rune', X, Y - 6 + i*4, 1, R, a, 0, i + 1); break;
    default: add(g); ell(g, X, Y, 7, 7, c1, a, 1); }
  add(g); glow(g, X, Y, 14, c1, .3*a); }
LAYERS.emblem = (C, o) => { const {g, now} = C, q = u(C, C.W*.6, C.W + .25), live = 1 - u(C, .7, 1); C.I = Math.max(C.I, C.W + .1); if (q <= 0 || live <= 0) return;
  const [x, y] = o.at === 't' ? [C.tx, C.ty] : [C.hx, C.hy], R = C.theirs ? C.FR : C.R, yy = y - 80 - 6*ease(q) + Math.sin(now*2)*1;
  emblemArt(g, o.k, x, yy, R, ease(q)*live, now); if (q < 1){ add(g); ring(C, g, x, yy, 10 + (1 - q)*20, (10 + (1 - q)*20)*.6, R[1], (1 - q)*live, 1); } };
/* roar: a shout (waves from the mouth, the ground shaken, embers or a red mist thrown up; a lion's golden mane of rays) */
LAYERS.roar = (C, o) => { const {g, R, hx, hy, dir, now} = C, q = u(C, C.W*.5, C.W + .5), live = 1 - u(C, .6, 1); C.I = Math.max(C.I, C.W + .05); if (q <= 0 || live <= 0) return; const x = hx + Math.cos(dir)*5, y = hy - 22;
  add(g); for (let i = 0; i < (o.big ? 5 : 3); i++){ const t = clamp(q*1.3 - i*.15); if (t <= 0 || t >= 1) continue; const rr = 6 + ease(t)*(o.self ? 24 : o.big ? 56 : 42);
    g.strokeStyle = rgba(i % 2 ? R[1] : R[2], (1 - t)*.85*live); g.lineWidth = 2.5 - i*.3; g.beginPath(); g.ellipse(x, y + 6, rr, rr*.6, 0, o.self ? 0 : dir - 1, o.self ? TAU : dir + 1); g.stroke(); }
  if (o.k === 'lion') for (let i = 0; i < 14; i++){ const an = i/14*TAU; line(g, x + Math.cos(an)*6, y + Math.sin(an)*5, x + Math.cos(an)*(10 + 8*bell(q)), y + Math.sin(an)*(8 + 6*bell(q)), R[1], .7*live, 1.5); }
  const pr = rand(C.f.seed + 4); for (let i = 0; i < 8; i++){ const ph = (q*1.2 + pr()) % 1; part(g, o.k === 'frenzy' || o.k === 'vengeance' ? 'drop' : 'ember', hx + (pr() - .5)*28, hy - 4 - ph*40, 1, R, live*(1 - ph), 0); }
  if (!o.self){ paint(g); for (let i = 0; i < 6; i++){ const an = i/6*TAU; part(g, 'smoke', hx + Math.cos(an)*(8 + q*20), hy + Math.sin(an)*(4 + q*8), 1 + q*2, R.concat(['130,110,90']), .4*live*(1 - q), 0); } }
  glow(g, x, y, 14 + 8*bell(q), R[2], .35*live); };
/* taunt: every foe in reach pulled round to the caster (a streak from each to him and a mark over it) */
LAYERS.taunt = (C, o) => { const {g, R, now} = C, q = u(C, C.W, C.W + .25), live = 1 - u(C, .6, 1); if (q <= 0 || live <= 0) return;
  for (const f of C.run.foes.filter(f => f.alive && Math.hypot(f.x - C.caster.x, f.y - C.caster.y) < 6).slice(0, 6)){ const [x, y] = C.S(...C.P(f)); add(g);
    line(g, x, y - 16, x + (C.hx - x)*ease(q), y - 16 + (C.hy - 16 - y + 16)*ease(q), SIDE_COL.harm.rim, .55*live, 1); px(g, x - 1, y - 48, 2, 6, R[1], live); px(g, x - 1, y - 40, 2, 2, R[1], live); glow(g, x, y - 44, 7, R[1], .35*live); } };
/* dash: afterimages along the dash, streaks and dust (a shield charge, guarding a friend, a tumble, a falcon's leap, a
   blink of stars, a step through shadow, a great charge) */
function ghostOf(g, h, x, y, c, a){ if (a <= 0 || !ART.gearLayers || typeof document === 'undefined') return; const {gearLayers, figTint} = ART; g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, a); const col = `rgb(${c})`; figTint(g, gearLayers(h), x, y, h.facing < 0, col); g.restore(); }
export const ART = {gearLayers: null, figTint: null};
LAYERS.dash = (C, o) => { const {g, R, hx, hy, dir, f} = C, [ox0, oy0] = C.S(f.x, f.y), gap = Math.hypot(hx - ox0, hy - oy0), cut = gap > 40 && o.k !== 'blink' && o.k !== 'shadow' ? 40/gap : 1, ox = hx + (ox0 - hx)*cut, oy = hy + (oy0 - hy)*cut, q = u(C, 0, .45),      /* (14 Nov: the streaks a short way behind the runner, who runs round corners now, not a line back to where it began) */ live = 1 - u(C, .45, .9); C.I = Math.max(C.I, .2); if (live <= 0) return; const far = Math.hypot(hx - ox, hy - oy) > 6;
  if (o.k === 'blink' || o.k === 'shadow'){ for (const [x, y, w] of [[ox, oy, 1], [hx, hy, 1]]){ if (o.k === 'blink'){ for (let i = 0; i < 10; i++){ const an = i/10*TAU + q*2, rr = 3 + q*16; part(g, i % 3 ? 'mote' : 'star', x + Math.cos(an)*rr, y - 14 + Math.sin(an)*rr*.8, 0, R, live*w, 0); } glow(g, x, y - 14, 14, R[1], .4*live); }
      else { paint(g); for (let i = 0; i < 8; i++){ const an = i/8*TAU; part(g, 'smoke', x + Math.cos(an)*(3 + q*12), y - 6 + Math.sin(an)*(2 + q*6) - q*8, 2 + q*2, R.concat([R[4]]), .6*live, 0); } } } return; }
  if (far && C.caster && C.caster.team === 0) for (let i = 1; i <= 3; i++){ const t = i/4; ghostOf(g, C.caster, ox + (hx - ox)*t, oy + (hy - oy)*t, R[1], .3*live*t); }
  add(g); for (let i = 0; i < 5; i++){ const off = (i - 2)*3; line(g, ox - Math.cos(dir)*6, oy - 14 + off, hx, hy - 14 + off, i % 2 ? R[2] : R[1], live*(.8 - Math.abs(i - 2)*.15), i === 2 ? 2 : 1); }
  paint(g); for (const [x, y, w] of [[ox, oy, 1], [hx, hy, .7]]) for (let i = 0; i < 6; i++){ const an = i/6*TAU; part(g, o.k === 'tumble' ? 'leaf' : 'smoke', x + Math.cos(an)*(4 + q*12), y - 3 - q*5 + Math.sin(an)*(2 + q*4), 1 + q*2, o.k === 'tumble' ? ELEM.nature.ramp : R.concat(['170,156,136']), .45*live*w*(1 - q), an); }
  if (o.k === 'shield' || o.k === 'grand'){ glow(g, hx + Math.cos(dir)*10, hy - 16, 14, R[1], .45*bell(q)); for (let i = 0; i < 8; i++) part(g, 'spark', hx + Math.cos(dir)*12 + (C.rnd() - .5)*6, hy - 16 + (C.rnd() - .5)*10, 1, R, bell(q), C.rnd()*TAU); }
  if (o.k === 'guard' && C.allies.length){ const [ax, ay] = C.allies[0]; add(g); line(g, hx, hy - 16, ax, ay - 16, C.FR[1], .7*live, 1.5); } };
/* images: copies of the caster (mirrors with glints, a dark blur, pale ghosts, smoke) */
LAYERS.images = (C, o) => { const {g, R, hx, hy, now} = C, q = ease(u(C, C.W, C.W + .3)), live = 1 - u(C, .7, 1); if (live <= 0) return; C.I = Math.max(C.I, C.W + .1);
  for (const s of [-1, 1, 0]){ const d = s*16*q, x = hx + d, y = hy - Math.abs(s)*2; if (C.caster.team === 0) ghostOf(g, C.caster, x, y, R[1], (s ? .38 : .15)*live);
    if (o.k === 'mirror' && s){ add(g); line(g, x - 3, y - 24, x + 2, y - 30, '255,255,255', .7*live*bell((now*1.5 + s) % 1)); }
    if (o.k === 'smokeclones' || o.k === 'blur'){ paint(g); part(g, 'smoke', x, y - 6, 2, R.concat([R[4]]), .5*live*(1 - q*.5), 0); } }
  for (let i = 0; i < 10; i++){ const an = i/10*TAU + C.k*4; part(g, o.k === 'ghost' ? 'wisp' : 'mote', hx + Math.cos(an)*(10 + q*14), hy - 16 + Math.sin(an)*12, 0, R, live, 0); } };
/* smoke: a smoke bomb's billow, the shadow swallowing the caster, the moon's veil, a trickster's puff */
LAYERS.smoke = (C, o) => { const {g, R, hx, hy, now} = C, q = u(C, C.W*.5, C.W + .4), live = 1 - u(C, .7, 1); C.I = Math.max(C.I, C.W + .1); if (q <= 0 || live <= 0) return; const pr = rand(C.f.seed + 7);
  if (o.k === 'bomb' && q < .2){ const t = q/.2; paint(g); px(g, hx + C.fc*12*t, hy - 20 + 18*t*t, 3, 3, '40,38,44', 1); }
  paint(g); for (let i = 0; i < 14; i++){ const an = pr()*TAU, v = 4 + pr()*20, t = ease(q), ppx = hx + Math.cos(an)*v*t, ppy = hy - 8 + Math.sin(an)*v*t*.5 - t*10 - pr()*8; part(g, 'smoke', ppx, ppy, 2 + t*3, R.concat([o.k === 'moon' ? '40,40,80' : o.k === 'trick' ? '70,50,104' : C.el.smoke]), .65*live*(1 - t*.4), 0); }
  if (o.k === 'moon'){ add(g); for (let i = 0; i < 8; i++) part(g, 'mote', hx + (pr() - .5)*24, hy - 6 - pr()*30, 0, R, live, 0); }
  if (o.k === 'trick') for (let i = 0; i < 6; i++){ const an = i/6*TAU + now*3; part(g, 'star', hx + Math.cos(an)*14*ease(q), hy - 16 + Math.sin(an)*8, 0, R, live, 0); }
  if (o.k === 'vanish'){ paint(g); ell(g, hx, hy - 14, 12, 18, '18,14,28', .45*live*q, 1, true); } };
/* spirits: summoned beasts and kin come out of a mist and run at the foe (spectral wolves and a hawk, a falcon, the red
   wolf, shadow twins, imps out of a gate, a hawk and a hound, the alpha, a greater fiend) */
export function beast(g, k, x, y, fc, R, a, now, big){ const X = r0(x), Y = r0(y), s = big ? 1.4 : 1, P = (dx, dy, w, h, c, al) => px(g, X + r0(dx*fc*s) - (fc < 0 ? r0(w*s) - 1 : 0), Y + r0(dy*s), Math.max(1, r0(w*s)), Math.max(1, r0(h*s)), c, a*(al == null ? 1 : al));
  add(g); const up = Math.sin(now*14) > 0 ? 1 : 0;
  if (k === 'hawk' || k === 'falcon'){ P(-5, -16 - up, 4, 1, R[1]); P(2, -16 - up, 4, 1, R[1]); P(-1, -16, 3, 2, R[0]); P(2, -16, 1, 1, '255,220,120'); return; }
  if (k === 'imp' || k === 'greater'){ P(-3, -10, 6, 7, R[2], .9); P(-2, -14, 4, 4, R[1]); P(-3, -16, 1, 2, R[0]); P(2, -16, 1, 2, R[0]); P(-7, -12 - up, 4, 2, R[3]); P(3, -12 - up, 4, 2, R[3]); P(1, -13, 1, 1, '255,255,200'); return; }
  if (k === 'twin'){ P(-3, -22, 6, 20, R[2], .5); P(-2, -26, 4, 4, R[1], .6); P(3, -14, 5, 1, '230,230,250', .8); return; }
  P(-6, -9, 11, 5, R[1], .8); P(3, -12, 4, 4, R[1], .85); P(6, -11, 2, 2, R[0]); P(-5, -4, 1, 4, R[2]); P(3, -4, 1, 4, R[2]); P(-8, -10 + up, 3, 1, R[2]); P(5, -11, 1, 1, '255,255,255'); }
LAYERS.spirits = (C, o) => { const {g, R, hx, hy, now, tx, ty} = C, q = u(C, C.W, C.W + .5), live = 1 - u(C, .72, 1); C.I = Math.max(C.I, C.W + .3); if (q <= 0 || live <= 0) return; const n = o.n || 1;
  const kinds = {wildhunt: ['wolf', 'wolf', 'hawk'], falcon: ['falcon'], redwolf: ['wolf'], twins: ['twin', 'twin'], demons: ['imp', 'imp'], hawkhound: ['hawk', 'wolf'], alpha: ['wolf'], imps: ['imp', 'imp', 'imp'], greater: ['greater']}[o.k] || ['wolf'];
  const RR = o.k === 'redwolf' ? ELEM.blood.ramp : R;
  for (let i = 0; i < Math.min(n, kinds.length); i++){ const side = i % 2 ? -1 : 1, sx = hx + side*14, sy = hy + 4 + i*3, t = ease(clamp((q - .3)/.7)), x = sx + (tx - sx)*t*.7, y = sy + (ty - sy)*t*.7;
    paint(g); for (let j = 0; j < 5; j++){ const an = j/5*TAU + now; part(g, 'smoke', sx + Math.cos(an)*6, sy - 4 + Math.sin(an)*3, 2, RR.concat([RR[3]]), .35*live*(1 - t), 0); }
    add(g); glow(g, x, y - 8, 12, RR[1], .35*live*clamp(q*3)); const ba = live*clamp(q*2.5 - .3);
    if (!(ba > .02 && ART.summonAt && ART.summonAt(g, o.k, C.f, i, x, y, tx >= x ? 1 : -1, RR, ba, now, o.big, C.caster))) beast(g, kinds[i], x, y, tx >= x ? 1 : -1, RR, ba, now, o.big); add(g);      /* (a body through the rig, view/summonfx.js castSummon, iq-m5-335b; else the old glyph) */
    for (let j = 0; j < 4; j++) part(g, 'wisp', x - (tx - sx)*.04*j - 4, y - 6 + j, 0, RR, live*(1 - j*.25)*t, 0); } };
/* quake: the ground broken all round (the earth, a fall from the sky, a mirthquake, boulders, a world-breaker's lava) */
LAYERS.quake = (C, o) => { const {g, R, hx, hy, now} = C, q = u(C, 0, .5), live = 1 - u(C, .55, 1); C.I = Math.max(C.I, .08); if (live <= 0) return; const L0 = (o.big ? 64 : 46)*Math.min(1.25, .85 + .15*C.grand);
  for (let a = 0; a < 7; a++){ const ang = a/7*TAU + .3, len = L0*(.7 + ((a*7) % 4)*.1); let x0 = hx, y0 = hy;
    for (let i = 0; i < 5; i++){ const p1 = (i + 1)/5; if (i/5 > q) break; const x1 = hx + Math.cos(ang)*len*p1 + ((i*5 + a) % 3 - 1), y1 = hy + Math.sin(ang)*len*.5*p1;
      paint(g); line(g, x0, y0, x1, y1, '20,14,10', .7*live, 2.5); add(g); line(g, x0, y0, x1, y1, o.k === 'world' ? ELEM.fire.ramp[1] : R[1], live, 1);
      if (i === 4){ const up = bell(clamp((q - .8)*5)); paint(g); part(g, o.k === 'crash' ? 'chunk' : 'chunk', x1 - 1, y1 - 3 - up*12, o.k === 'crash' ? 2 : 1, ELEM.earth.ramp, live, 0); } x0 = x1; y0 = y1; } }
  add(g); ring(C, g, hx, hy, 8 + ease(q)*L0, (8 + ease(q)*L0)*.47, R[1], (1 - q)*live, 2); paint(g);
  for (let i = 0; i < 8; i++){ const an = i/8*TAU; part(g, 'smoke', hx + Math.cos(an)*(10 + q*L0*.6), hy + Math.sin(an)*(5 + q*L0*.25) - 4 - q*8, 2 + q*2, R.concat(['140,120,100']), .45*live*(1 - q), 0); }
  if (o.k === 'mirth') for (let i = 0; i < 8; i++){ const ph = (now*.8 + i/8) % 1, an = i/8*TAU; part(g, 'note', hx + Math.cos(an)*L0*.6, hy + Math.sin(an)*L0*.25 - ph*24, 1, R, live*(1 - ph), 0); }
  if (o.k === 'world'){ add(g); glow(g, hx, hy, L0*.8, ELEM.fire.ramp[2], .3*live); } };
/* revive: light from above on the fallen friend, their spirit drawn back up into them, feathers or stars, the sun badge */
LAYERS.revive = (C, o) => { const {g, now} = C, q = u(C, C.W, C.W + .6), live = 1 - u(C, .78, 1); C.I = Math.max(C.I, C.W + .2); if (q <= 0 || live <= 0) return;
  const R = o.k === 'stars' ? ELEM.moon.ramp : o.k === 'sunrise' ? ELEM.dawn.ramp : C.theirs ? C.FR : ELEM.holy.ramp, list = o.all && C.allies.length ? C.allies.filter(a => a[2] !== C.caster) : [[C.tx, C.ty]];
  (list.length ? list : [[C.tx, C.ty]]).forEach(([x, y], j) => { const t = clamp(q - j*.05), a = live*clamp(t*3); add(g);
    const w = 8 + 4*bell(t); if (!/^(hands|stars|sunrise)$/.test(o.k)) for (const [ww, al] of [[1.4, .1], [.8, .2], [.35, .3]]) column(g, x, y - 130, w*ww*2, 130, R[1], al*a);      // (iq-m5-137: each raising its own: a pillar from above, hands laid on, stars wheeling down, the sun coming up)
    if (o.k === 'hands') for (const s2 of [-1, 1]){ const hx2 = x + s2*8, hy2 = y - 40 + 22*ease(clamp(t*1.6)); ell(g, hx2, hy2, 4, 5, R[1], .8*a, 1, true); for (let f2 = 0; f2 < 4; f2++) line(g, hx2 - 3 + f2*2, hy2 - 4, hx2 - 3 + f2*2 + s2, hy2 - 9, R[0], .8*a, 1); if (t > .55) ell(g, x, y - 18, 6 + (t - .55)*40, (6 + (t - .55)*40)*.6, R[2], a*(1 - t), 1.5); }
    if (o.k === 'stars') for (let i = 0; i < 7; i++){ const an = i/7*TAU + t*6, rr = 26*(1 - ease(t)) + 4, sy2 = y - 64 + 50*ease(t) - i*2; part(g, 'star', x + Math.cos(an)*rr, sy2 + Math.sin(an)*rr*.4, 1, R, a, 0); }
    if (o.k === 'sunrise') for (let i = 0; i < 9; i++){ const an = Math.PI + (i + .5)/9*Math.PI, L = 10 + 22*ease(t); line(g, x + Math.cos(an)*8, y - 2 + Math.sin(an)*6, x + Math.cos(an)*L, y - 2 + Math.sin(an)*L*.8, R[i % 2 ? 2 : 1], a, 1.4); }
    const sy = y - 6 - 30*(1 - ease(t)); paint(g); ell(g, x, sy - 8, 4, 8, R[3], .3*a*(1 - t), 1, true); add(g); ell(g, x, sy - 8, 4, 8, R[1], .6*a*(1 - t), 1);      // their spirit, sinking back into them
    for (let i = 0; i < 10; i++){ const ph = (now*.6 + i/10) % 1; part(g, o.k === 'angel' || o.k === 'hands' ? 'feather' : o.k === 'stars' ? 'star' : 'mote', x + (i - 5)*2.4 + Math.sin(now + i)*2, y - 60 + ph*50, 0, R, a*(1 - ph)*.9, 0); }
    if (o.k === 'angel' || o.k === 'intervention') for (const s of [-1, 1]) for (let i = 0; i < 5; i++){ g.strokeStyle = rgba(R[1], a*(.8 - i*.12)); g.lineWidth = 1; g.beginPath(); g.moveTo(x + s*3, y - 30); g.quadraticCurveTo(x + s*14, y - 44 + i*3, x + s*22, y - 32 + i*4); g.stroke(); }
    if (o.k === 'sunrise'){ ell(g, x, y - 2, 12*ease(t), 6*ease(t), R[1], a, 1, true); }
    ring(C, g, x, y, 6 + ease(t)*20, (6 + ease(t)*20)*.47, R[1], a*(1 - t*.5), 1.5); glow(g, x, y - 14, 18, R[1], .45*a); }); };
/* unmake: a foe drawn into nothing (flakes pulled in, a reaper's scythe across it, an eye of the void opening, ruin) */
LAYERS.unmake = (C, o) => { const {g, R, tx, ty, now} = C, q = u(C, C.W, C.W + .6), live = 1 - u(C, .78, 1); C.I = Math.max(C.I, C.W + .25); if (q <= 0 || live <= 0) return; const y = ty - 16;
  if (o.k === 'reaper' && q < .6){ const t = q/.6, an = -2.6 + t*2.4; add(g); g.strokeStyle = rgba(R[1], .8*live); g.lineWidth = 2; g.beginPath(); g.ellipse(tx, y, 22, 14, 0, an - .9, an); g.stroke(); line(g, tx, y, tx + Math.cos(an)*22, y + Math.sin(an)*14, '120,100,90', live, 1); }
  if (o.k === 'void2'){ const op = ease(clamp(q*2)); paint(g); ell(g, tx, y - 34, 10, 5*op, '8,4,14', .95*live, 1, true); add(g); ell(g, tx, y - 34, 10, 5*op, R[1], live, 1); ell(g, tx, y - 34, 2.5*op, 2.5*op, R[0], live, 1, true); }
  paint(g); for (let i = 0; i < 14; i++){ const an = i*2.4 + q*3, rr = (1 - q)*26*((i % 5)/5 + .25); part(g, o.k === 'ruin' ? 'chunk' : 'flake', tx + Math.cos(an)*rr, y + Math.sin(an)*rr*.7 - q*8, 1, o.k === 'ruin' ? ELEM.earth.ramp : R, live, 0); }
  for (let i = 0; i < 6; i++){ const ph = (q*1.4 + i/6) % 1; part(g, o.k === 'ruin' ? 'smoke' : 'wisp', tx - 9 + (i*5) % 18, ty - 8 - ph*40, 1, R.concat([R[4]]), (1 - ph)*live*.8, 0); }
  add(g); ring(C, g, tx, y, 4 + (1 - q)*20, (4 + (1 - q)*20)*.8, R[1], live, 1.5); glow(g, tx, y, 12, R[2], .3*live); };
/* notes: a song (notes going up in a spiral from the lute, the staff's lines in rings, or raining on every foe) */
LAYERS.notes = (C, o) => { const {g, R, hx, hy, now} = C, q = u(C, C.W*.5, C.W + .6), live = 1 - u(C, .7, 1); C.I = Math.max(C.I, C.W + .1); if (q <= 0 || live <= 0) return;
  const RR = o.k === 'lull' || o.k === 'dirge' ? ELEM.moon.ramp : o.k === 'mend' || o.k === 'hymn' || o.k === 'chorus2' ? ELEM.nature.ramp : o.k === 'choir' ? ELEM.holy.ramp : R;
  add(g); for (let i = 0; i < 3; i++){ const ph = (q*1.2 + i/3) % 1; g.setLineDash([2, 2]); ring(C, g, hx, hy - 16, 8 + ph*30, (8 + ph*30)*.5, RR[2], .5*live*(1 - ph), 1); g.setLineDash([]); }
  if (o.all) for (const f of C.run.foes.filter(f => f.alive).slice(0, 6)){ const [x, y] = C.S(...C.P(f)); for (let i = 0; i < 3; i++){ const ph = (now*.9 + i/3) % 1; part(g, 'note', x - 4 + i*4, y - 50 + ph*30, 1, RR, live*(1 - ph), 0); } glow(g, x, y - 20, 10, RR[1], .3*live); }
  const n = o.k === 'chorus' || o.k === 'finale' ? 10 : 7; for (let i = 0; i < n; i++){ const an = i/n*TAU + q*(o.k === 'lull' ? 2 : 5), rr = 10 + q*16, ppx = hx + Math.cos(an)*rr, ppy = hy - 14 - q*22 + Math.sin(an)*rr*.4 - (i % 3)*3;
    part(g, 'note', ppx, ppy, 1, RR, live*(.6 + .4*Math.sin(now*4 + i)), 0); }
  if (o.k === 'discord') for (let i = 0; i < 3; i++) line(g, hx + 6, hy - 22 + i*2, hx + 18, hy - 26 + i*3 + Math.sin(now*20 + i)*2, RR[1], .6*live); };
/* drops: a spray at the target (blood, poison, venom, opened veins, a red mist drawn off every foe) */
LAYERS.drops = (C, o) => { const {g, tx, ty} = C, q = u(C, C.I, C.I + .5), live = 1 - q; if (C.k < C.I || live <= 0) return;
  const R = o.k === 'poison' || o.k === 'venom' ? (o.k === 'venom' ? ['230,200,255', '170,120,230', '110,70,170', '60,40,100'] : ELEM.poison.ramp) : ELEM.blood.ramp, list = o.all && C.foes.length ? C.foes : [[tx, ty]], pr = rand(C.f.seed + 13);
  list.forEach(([x, y]) => { for (let i = 0; i < (o.light ? 6 : 12); i++){ const an = -Math.PI/2 + (pr() - .5)*2.6, v = 12 + pr()*20, ppx = x + Math.cos(an)*v*q, ppy = y - 16 + Math.sin(an)*v*q*.8 + 40*q*q; part(g, o.k === 'mist' ? 'wisp' : o.k === 'poison' ? 'bubble' : 'drop', ppx, ppy, 1, R, live, an, i); }
    if (o.k === 'mist'){ const t = q; for (let i = 0; i < 4; i++) part(g, 'drop', x + (C.hx - x)*t + i*2, y - 14 + (C.hy - y)*t - Math.sin(t*Math.PI)*14, 1, R, live, 0); }
    paint(g); ell(g, x, y, 3 + q*6, (3 + q*6)*.4, o.k === 'poison' ? '60,100,30' : '100,12,18', .5*live*q, 1, true); }); };
/* form: taking a form (it grows huge, it rises on light, wings unfold, it burns like the sun; blades and arrows ring it) */
const FORM_RINGS = {titan: 3, rampage: 1, wrath: 2, blades: 0, cuts: 0, hunt: 1, archon: 0, saga: 1, dawnwings: 0, goldwings: 1, sun: 0, demonlord: 2}, FORM_PILLAR = new Set(['archon', 'dawnwings', 'sun', 'saga', 'hunt']);
LAYERS.form = (C, o) => { const {g, R, hx, hy, now} = C, q = u(C, C.W, C.W + .5), live = 1 - u(C, .72, 1); C.I = Math.max(C.I, C.W + .15); if (q <= 0 || live <= 0) return; const x = hx, y = hy;
  const nr = FORM_RINGS[o.k] == null ? 3 : FORM_RINGS[o.k];      // (iq-m5-137: grounded forms ring the floor, risen ones stand in a pillar of light, each its own)
  add(g); for (let i = 0; i < nr; i++){ const t = clamp(q*1.3 - i*.15); ring(C, g, x, y, 8 + ease(t)*46, (8 + ease(t)*46)*.47, R[i % 2 ? 2 : 1], (1 - t)*live, 2); }
  if (FORM_PILLAR.has(o.k)) column(g, x, y - 90, o.k === 'archon' ? 14 : 24, 90, R[1], .3*live*bell(q));
  const pr = rand(C.f.seed + 17), pk = {titan: 'chunk', rampage: 'ember', wrath: 'ember', demonlord: 'ember', blades: 'spark', cuts: 'drop', hunt: 'leaf', archon: 'rune', saga: 'rune', dawnwings: 'feather', goldwings: 'feather', sun: 'ember'}[o.k] || 'mote';
  for (let i = 0; i < 10; i++){ const an = pr()*TAU, ph = (q*1.1 + pr()) % 1; part(g, pk, x + Math.cos(an)*(6 + ph*20), y - 6 - ph*44 + Math.sin(an)*4, 1, pk === 'chunk' ? ELEM.earth.ramp : R, live*(1 - ph), an, i); }
  if (o.k === 'dawnwings' || o.k === 'goldwings' || o.k === 'archon') for (const s of [-1, 1]) for (let i = 0; i < 6; i++){ const sp = 12 + ease(q)*16; g.strokeStyle = rgba(i % 2 ? R[2] : R[1], live*(1 - i*.1)); g.lineWidth = i < 2 ? 2 : 1; g.beginPath(); g.moveTo(x + s*3, y - 26); g.quadraticCurveTo(x + s*sp*.6, y - 44 + i*3, x + s*sp, y - 34 + i*4.5); g.stroke(); }
  if (o.k === 'blades' || o.k === 'cuts') for (let i = 0; i < 8; i++){ const an = i/8*TAU + now*3; line(g, x + Math.cos(an)*14, y - 14 + Math.sin(an)*6, x + Math.cos(an + .4)*20, y - 14 + Math.sin(an + .4)*8, o.k === 'cuts' ? ELEM.blood.ramp[1] : R[0], .8*live, 1); }
  if (o.k === 'demonlord') for (const s of [-1, 1]){ paint(g); poly(g, [[x + s*3, y - 34], [x + s*10, y - 46 - 4*bell(q)], [x + s*6, y - 32]], '60,30,30', live); }
  if (o.k === 'sun') for (let i = 0; i < 12; i++){ const an = i/12*TAU + now*.5; line(g, x + Math.cos(an)*12, y - 22 + Math.sin(an)*10, x + Math.cos(an)*(18 + 6*bell(q)), y - 22 + Math.sin(an)*(14 + 4*bell(q)), R[1], .6*live, 1.5); }
  glow(g, x, y - 18, 22 + 8*bell(q), R[1], .4*live); if (q < .25) flash(g, R[1], .02*(1 - q/.25)); };
/* sig: each skill's own release and impact (iq-m5-137, the user's point 13: "every skill its own unique animation"). Laid
   on top of a skill's layers so no two skills move alike in another colour: o.rel is how the power leaves the hand (or
   gathers round the caster), o.hit how it lands (on the target, or on the caster for what a hero does for himself). In the
   skill's element; a friend's rises and opens, a harm's comes down and in. view/spellbook.js SIG names the pair for each
   skill (no two the same); tools/police/skillanim137.mjs draws every cast and fails two whose shapes move alike. */
const SIG_SELF = /^(ward|frenzy|deathless|last|evade|vanish|form|pact|tauntall|echo|spirits|fiendfury|buff|avenge|choir|wardall|rampart|mercy|miracle|heal)$/;
const SIG_REL = {
  lob: (C, q, a, x0, y0, x1, y1) => { add(C.g); for (let i = 0; i < 7; i++){ const t = clamp(q*1.2 - i*.06); if (t <= 0) continue; const x = x0 + (x1 - x0)*t, y = y0 + (y1 - y0)*t - Math.sin(t*Math.PI)*34; px(C.g, x - 1, y - 1, 3 - (i > 3 ? 1 : 0), 3 - (i > 3 ? 1 : 0), C.R[i ? 1 : 0], a*(1 - i*.11)); } },
  helix: (C, q, a, x0, y0, x1, y1) => { add(C.g); const n = 14; for (let i = 0; i < n; i++){ const t = i/n*q, x = x0 + (x1 - x0)*t, y = y0 + (y1 - y0)*t, w = Math.sin(t*14 + C.now*6)*5; px(C.g, x, y + w, 2, 2, C.R[1], a); px(C.g, x, y - w, 2, 2, C.R[2], a*.8); } },
  zig: (C, q, a, x0, y0, x1, y1) => { add(C.g); const n = 7, ex = x0 + (x1 - x0)*q, ey = y0 + (y1 - y0)*q; const pts = []; for (let i = 0; i <= n; i++){ const t = i/n; pts.push([x0 + (ex - x0)*t + (i % 2 ? 4 : -4)*(i < n ? 1 : 0), y0 + (ey - y0)*t + (i % 2 ? -5 : 5)*(i < n ? 1 : 0)]); }
    for (let i = 1; i < pts.length; i++){ line(C.g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], C.R[2], a*.6, 3); line(C.g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], C.R[0], a, 1); } },
  twin: (C, q, a, x0, y0, x1, y1) => { add(C.g); const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0)/d*4, ny = (x1 - x0)/d*4, t0 = Math.max(0, q - .35); for (const s of [-1, 1]) line(C.g, x0 + (x1 - x0)*t0 + nx*s, y0 + (y1 - y0)*t0 + ny*s, x0 + (x1 - x0)*q + nx*s, y0 + (y1 - y0)*q + ny*s, C.R[1], a, 2); },
  fan: (C, q, a, x0, y0, x1, y1) => { add(C.g); const d0 = Math.atan2(y1 - y0, x1 - x0); for (const o of [-.5, 0, .5]){ const L = 8 + 26*ease(q); line(C.g, x0, y0, x0 + Math.cos(d0 + o)*L, y0 + Math.sin(d0 + o)*L*.7, C.R[o ? 2 : 1], a, o ? 1 : 2); } },
  rise: (C, q, a) => { add(C.g); const {hx, hy} = C; for (let i = 0; i < 9; i++){ const ph = (q*1.4 + i/9) % 1; px(C.g, hx - 9 + (i*7) % 19, hy - ph*46, 2, 3, C.R[i % 3 ? 1 : 0], a*(1 - ph)); } },
  ripple: (C, q, a) => { add(C.g); const {hx, hy} = C; for (let i = 0; i < 3; i++){ const t = clamp(q*1.4 - i*.2); if (t <= 0 || t >= 1) continue; const r = 6 + t*30; ring(C, C.g, hx, hy, r, r*.45, C.R[1 + i % 2], a*(1 - t), 1.5); } },
  orbit: (C, q, a) => { add(C.g); const {hx, hy} = C, r = 10 + 8*bell(q); for (let i = 0; i < 6; i++){ const an = i/6*TAU + q*9; px(C.g, hx + Math.cos(an)*r - 1, hy - 18 + Math.sin(an)*r*.45 - 1, 3, 3, C.R[i % 2 ? 1 : 0], a); } },
  skyfall: (C, q, a, x0, y0, x1, y1) => { add(C.g); const y = y1 - 96 + 80*easeIn(q); line(C.g, x1, y - 22, x1, y, C.R[2], a*.5, 4); line(C.g, x1, y - 22, x1, y, C.R[0], a, 1); px(C.g, x1 - 2, y - 2, 4, 4, C.R[0], a); },
  furrow: (C, q, a, x0, y0, x1, y1) => { add(C.g); const fx0 = C.hx, fy0 = C.hy, fx1 = fx0 + (C.tx - fx0)*q, fy1 = fy0 + (C.ty - fy0)*q; line(C.g, fx0, fy0, fx1, fy1, C.R[2], a, 2);
    for (let i = 1; i < 6; i++){ const t = i/6*q, x = fx0 + (C.tx - fx0)*t, y = fy0 + (C.ty - fy0)*t; line(C.g, x, y, x + (i % 2 ? 4 : -4), y - 3, C.R[1], a, 1); } },
  ribbon: (C, q, a, x0, y0, x1, y1) => { add(C.g); let lx = x0, ly = y0; for (let i = 1; i <= 16; i++){ const t = i/16*q, x = x0 + (x1 - x0)*t, y = y0 + (y1 - y0)*t + Math.sin(t*12)*7; line(C.g, lx, ly, x, y, C.R[1], a, 2); lx = x; ly = y; } },
  beads: (C, q, a, x0, y0, x1, y1) => { add(C.g); for (let i = 0; i < 5; i++){ const t = clamp(q - i*.08); if (t <= 0) continue; const x = x0 + (x1 - x0)*t, y = y0 + (y1 - y0)*t; px(C.g, x - 2, y - 2, 4, 4, C.R[i % 2], a*(1 - i*.12)); } },
  slashX: (C, q, a) => { add(C.g); const x = C.hx + C.fc*12, y = C.hy - 18, L = 12*ease(q); line(C.g, x - L, y - L*.8, x + L, y + L*.8, C.R[1], a, 2); line(C.g, x - L, y + L*.8, x + L, y - L*.8, C.R[1], a*clamp(q*2 - .5), 2); },
  star5: (C, q, a) => { add(C.g); const x = C.hx, y = C.hy - 52, r = 11; const pts = []; for (let i = 0; i < 5; i++){ const an = -Math.PI/2 + i*2*TAU/5; pts.push([x + Math.cos(an)*r, y + Math.sin(an)*r*.8]); } const n = Math.ceil(q*5);
    for (let i = 0; i < n; i++){ const A = pts[i], B = pts[(i + 1) % 5]; line(C.g, A[0], A[1], B[0], B[1], C.R[1], a, 1.4); } },
  spokes: (C, q, a) => { add(C.g); const {hx, hy} = C; for (let i = 0; i < 8; i++){ const an = i/8*TAU + q*2, r0b = 8 + q*8; line(C.g, hx + Math.cos(an)*r0b, hy - 10 + Math.sin(an)*r0b*.5, hx + Math.cos(an)*(r0b + 8), hy - 10 + Math.sin(an)*(r0b + 8)*.5, C.R[i % 2 ? 2 : 1], a, 1.5); } },
  hook: (C, q, a, x0, y0, x1, y1) => { add(C.g); const mx = (x0 + x1)/2, my = Math.min(y0, y1) - 40; let lx = x0, ly = y0; for (let i = 1; i <= 14; i++){ const t = i/14*q, x = (1 - t)*(1 - t)*x0 + 2*(1 - t)*t*(mx + 30) + t*t*x1, y = (1 - t)*(1 - t)*y0 + 2*(1 - t)*t*my + t*t*y1; line(C.g, lx, ly, x, y, C.R[i > 10 ? 0 : 1], a, 2); lx = x; ly = y; } },
  stomp: (C, q, a) => { add(C.g); const {hx, hy} = C; chev(C.g, hx, hy - 30 + 18*ease(q), 7, C.R[1], a, true); chev(C.g, hx, hy - 38 + 18*ease(q), 5, C.R[2], a*.7, true); paint(C.g); for (const s of [-1, 1]) ell(C.g, hx + s*(6 + q*10), hy - 1, 4, 2, C.R[3], a*.5, 1, true); },
  shroud: (C, q, a) => { add(C.g); const {hx, hy} = C, w = 18 - 8*ease(q); if (C.big){ glow(C.g, hx, hy - 18, w + 10, C.R[2], .35*a); add(C.g); for (let i = 0; i < 10; i++){ const an = i/10*TAU + C.now*2; px(C.g, hx + Math.cos(an)*w - 1, hy - 18 + Math.sin(an)*24 - 1, 2, 2, C.R[i % 2 ? 1 : 2], a*.8); } } else { ell(C.g, hx, hy - 18, w, 24, C.R[2], a*.8, 1.5); ell(C.g, hx, hy - 18, w*.6, 18, C.R[1], a*.5, 1); } }
};
const SIG_HIT = {
  spikes: (C, q, a, x, y) => { add(C.g); const L = 6 + 16*ease(q); for (let i = 0; i < 8; i++){ const an = i/8*TAU + .2; line(C.g, x, y, x + Math.cos(an)*L*(i % 2 ? .6 : 1), y + Math.sin(an)*L*(i % 2 ? .45 : .75), C.R[i % 2 ? 2 : 0], a, i % 2 ? 1 : 2); } },
  quake: (C, q, a, x, y0) => { add(C.g); const y = y0 + 14; for (let i = 0; i < 2; i++){ const r = 8 + ease(q)*(16 + i*10); ring(C, C.g, x, y, r, r*.4, C.R[2 - i], a*(1 - q*.5), 1.5); } for (let i = 0; i < 4; i++){ const an = i/4*TAU + .7; line(C.g, x, y, x + Math.cos(an)*14*ease(q), y + Math.sin(an)*6*ease(q), C.R[1], a, 1); } },
  needle: (C, q, a, x, y) => { add(C.g); const top = y + 12 - 70*ease(q); line(C.g, x, y + 12, x, top, C.R[2], a*.5, 3); line(C.g, x, y + 12, x, top, C.R[0], a, 1); poly(C.g, [[x, top - 6], [x + 4, top], [x, top + 6], [x - 4, top]], C.R[1], a); },
  crater: (C, q, a, x, y0) => { const y = y0 + 14; paint(C.g); ell(C.g, x, y, 12 + 4*q, 5 + 2*q, C.R[3], a*.6, 1, true); add(C.g); ell(C.g, x, y, 13 + 4*q, 5.5 + 2*q, C.R[1], a, 1.2);
    for (let i = 0; i < 5; i++){ const an = -Math.PI*(.15 + .7*i/4), v = 18*q; px(C.g, x + Math.cos(an)*v, y - 6 + Math.sin(an)*v*1.4 + 20*q*q, 3, 3, C.R[2], a); } },
  rune: (C, q, a, x, y0) => { add(C.g); const y = y0 + 14, r = 6 + 10*ease(q), an = q*2; const pts = [0, 1, 2, 3].map(i => [x + Math.cos(an + i*TAU/4)*r, y + Math.sin(an + i*TAU/4)*r*.45]); poly(C.g, pts, C.R[1], a, 1.5); px(C.g, x - 1, y - 1, 3, 3, C.R[0], a); },
  plus: (C, q, a, x, y) => { add(C.g); const L = 4 + 14*bell(q); line(C.g, x - L, y, x + L, y, C.R[1], a, 2); line(C.g, x, y - L, x, y + L, C.R[1], a, 2); px(C.g, x - 1, y - 1, 3, 3, C.R[0], a); },
  shatter: (C, q, a, x, y) => { add(C.g); for (let i = 0; i < 7; i++){ const an = i/7*TAU + .3, v = 4 + 20*ease(q), cx = x + Math.cos(an)*v, cy = y + Math.sin(an)*v*.7; poly(C.g, [[cx, cy - 3], [cx + 3, cy + 2], [cx - 2, cy + 2]], C.R[i % 2 ? 1 : 2], a); } },
  implode: (C, q, a, x, y) => { add(C.g); for (let i = 0; i < 10; i++){ const an = i/10*TAU + q*5, r = (1 - q)*26; px(C.g, x + Math.cos(an)*r - 1, y + Math.sin(an)*r*.6 - 1, 2, 2, C.R[i % 3 ? 1 : 0], a); } },
  petals: (C, q, a, x, y) => { add(C.g); const r = 4 + 10*ease(q); for (let i = 0; i < 6; i++){ const an = i/6*TAU; ell(C.g, x + Math.cos(an)*r, y - 4 + Math.sin(an)*r*.5, 4, 2.4, C.R[i % 2 ? 1 : 0], a, 1); } },
  bars: (C, q, a, x, y0) => { add(C.g); const y = y0 + 12, h = 30*ease(q); for (let i = 0; i < 5; i++){ const an = i/5*TAU, bx = x + Math.cos(an)*12, by = y + Math.sin(an)*5; line(C.g, bx, by, bx, by - h, C.R[i % 2 ? 2 : 1], a, 1.5); } ell(C.g, x, y - h, 12, 5, C.R[1], a*.7, 1); },
  crownup: (C, q, a, x, y) => { add(C.g); const yy = y - 30 - 10*ease(q); for (let i = 0; i < 7; i++){ const an = i/7*TAU, bx = x + Math.cos(an)*11, by = yy + Math.sin(an)*4; line(C.g, bx, by, bx, by - 5 - 2*(i % 2), C.R[1], a, 1.2); } ell(C.g, x, yy, 11, 4, C.R[2], a*.8, 1); },
  rain: (C, q, a, x, y) => { add(C.g); for (let i = 0; i < 6; i++){ const ph = clamp(q*1.5 - i*.08), dx = (i - 2.5)*5, yy = y - 50 + 46*ph; if (ph <= 0 || ph >= 1) continue; line(C.g, x + dx, yy - 6, x + dx, yy, C.R[1], a, 1.4); } },
  tri: (C, q, a, x, y) => { add(C.g); const r = 4 + 9*ease(q), yy = y - 34, d = C.side === 'harm' ? 1 : -1; poly(C.g, [[x, yy - d*r], [x + r, yy + d*r*.7], [x - r, yy + d*r*.7]], C.R[1], a, 1.5); },
  stack: (C, q, a, x, y) => { add(C.g); const down = C.side === 'harm'; for (let i = 0; i < 3; i++){ const t = clamp(q*1.4 - i*.15); chev(C.g, x, y - 26 - i*6 + (down ? 1 : -1)*8*t, 6, C.R[i ? 2 : 1], a*t, down); } },
  ringhalo: (C, q, a, x, y) => { add(C.g); const yy = y - 44 + (C.side === 'harm' ? 8 : -6)*ease(q); if (C.big){ glow(C.g, x, yy, 14, C.R[1], .4*a); add(C.g); for (let i = 0; i < 8; i++){ const an = i/8*TAU + C.now*3; px(C.g, x + Math.cos(an)*9 - 1, yy + Math.sin(an)*3.2 - 1, 2, 2, C.R[i % 2 ? 0 : 1], a); } } else { ell(C.g, x, yy, 9, 3.2, C.R[1], a, 1.6); ell(C.g, x, yy, 6, 2, C.R[0], a*.6, 1); } },
  splashcrown: (C, q, a, x, y0) => { add(C.g); const y = y0 + 10; for (let i = 0; i < 8; i++){ const an = -Math.PI + i/7*Math.PI, v = 16*q; px(C.g, x + Math.cos(an)*v, y + Math.sin(an)*v*.9 + 18*q*q, 2, 3, C.R[i % 2 ? 1 : 2], a); } },
  eye: (C, q, a, x, y) => { add(C.g); const yy = y - 38, w = 10, h = 5*ease(q); C.g.strokeStyle = rgba(C.R[1], a); C.g.lineWidth = 1.4; C.g.beginPath(); C.g.moveTo(x - w, yy); C.g.quadraticCurveTo(x, yy - h*2, x + w, yy); C.g.quadraticCurveTo(x, yy + h*2, x - w, yy); C.g.stroke(); px(C.g, x - 1, yy - 1, 3, 3, C.R[0], a); },
  twister: (C, q, a, x, y0) => { add(C.g); const y = y0 + 12; for (let i = 0; i < 6; i++){ const r = 3 + i*2.2, yy = y - i*7*ease(q), sw = Math.sin(C.now*8 + i)*2; if (C.big){ glow(C.g, x + sw, yy, r + 4, C.R[1], .14*a); add(C.g); for (let j = 0; j < 3; j++){ const an = C.now*7 + i*1.3 + j*TAU/3; px(C.g, x + sw + Math.cos(an)*r - 1, yy + Math.sin(an)*r*.35 - 1, 2, 2, C.R[j ? 1 : 0], a*(1 - i*.08)); } } else ell(C.g, x + sw, yy, r, r*.35, C.R[i % 2 ? 2 : 1], a*(1 - i*.08), 1.2); } }
};
export const SIG_RELS = Object.keys(SIG_REL), SIG_HITS = Object.keys(SIG_HIT);
LAYERS.sig = (C, o) => { const self = C.side !== 'harm' && SIG_SELF.test(C.kind), [x0, y0] = C.hand, x1 = self ? C.hx : C.tx, y1 = (self ? C.hy : C.ty) - 14;
  const qr = u(C, C.W, C.W + .32), lr = 1 - u(C, C.W + .34, C.W + .46), qh = u(C, C.W + .26, C.W + .62), lh = 1 - u(C, C.W + .6, .92);
  const big = (x, y, k, fn) => { const g = C.g; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); fn(); g.restore(); }, Z = Math.min(1.9, 1.5*Math.max(1, C.grand*.9));      // (drawn large enough to be the cast's own, not a detail of it)
  if (qr > 0 && lr > 0 && SIG_REL[o.rel]){ const go = () => SIG_REL[o.rel](C, qr, .9*lr*C.live, x0, y0, x1, y1); if (SIG_ROUND.has(o.rel)) big(C.hx, C.hy - 14, Z*.9, go); else go(); }
  if (qh > 0 && lh > 0 && SIG_HIT[o.hit]) big(x1, y1, Z, () => SIG_HIT[o.hit](C, qh, .9*lh*C.live, x1, y1)); };
const SIG_ROUND = new Set(['rise', 'ripple', 'orbit', 'slashX', 'star5', 'spokes', 'stomp', 'shroud']);
LAYERS.aura = () => {};
/* ------------------------------------------------------------------ the higher forms' own layers (iq-m5-319; the user,
   18 Nov: "you know me, i like flashy and intricate skills"): each form's cast built of several beats of its own on top of
   the shared ones, and every form's sigil (formsig) turning under the caster as its flourish. Held to the one budget of
   added light (glow, column, flash all go through takeGlow and takeFlash; view/fxbudget.js), so a fight never whites out */
const FORM_COL = {ironwall: '200,214,232', warmaster: '255,200,96', justicar: '255,238,190', sunwarden: '255,214,110', bloodsworn: '220,46,52', wrathborn: '255,128,52', packlord: '170,220,255',
  marksman: '255,92,72', nightblade: '140,232,96', phantom: '200,150,255', infernalist: '255,120,40', rimecaller: '170,226,255', starseer: '214,206,255', purifier: '255,220,140',
  fiendbinder: '190,96,255', blightblade: '126,214,96', runesinger: '255,206,130', songweaver: '170,240,190'};
/* the form's sigil: two rings turning against each other under the caster, a star of spokes between them that draws itself,
   the form's glyph rising over the head and settling; in the form's own colour (a friend's cast keeps its gold rising, a
   harm's comes down: the glyph points down for harm) */
/* Ascension V's crown (R9): a crown of light rising over the caster, its points the path's own count and cut (o.n points,
   o.cut 'spike', 'round' or 'leaf'), a ring of motes falling from it, in the form's colour with gold at its rim; lit into
   the one budget of added light (never a white-out) */
LAYERS.crownrise = (C, o) => { const {g, hx, hy, now, k} = C, c = FORM_COL[o.k] || C.R[1], live = C.live; if (live <= 0) return; add(g);
  const q = ease(clamp(k*2.2)), y0 = hy - 30 - 16*q, n = o.n || 5, w = 9 + n*1.6, ga = live*Math.min(1, k*3), cut = o.cut || 'spike';
  line(g, hx - w, y0, hx + w, y0, '255,226,138', .8*ga, 2); line(g, hx - w + 1, y0 + 2, hx + w - 1, y0 + 2, c, .6*ga, 1);
  for (let i = 0; i < n; i++){ const x = hx - w + (i + .5)*(2*w/n), h = (i === (n - 1) >> 1 ? 9 : 6)*q, sway = Math.sin(now*3 + i)*.6;
    if (cut === 'round') ell(g, x, y0 - h*.6, 1.8, 1.8, c, .8*ga, 1, true);
    else if (cut === 'leaf') poly(g, [[x - 2, y0], [x + sway, y0 - h], [x + 2, y0]], c, .7*ga);
    else poly(g, [[x - 1.6, y0], [x + sway*.5, y0 - h], [x + 1.6, y0]], '255,236,180', .8*ga);
    if (((i + (now*4 | 0)) % 3) === 0) part(g, 'mote', x, y0 + 4 + (now*18 + i*7) % 22, 1, C.R, .6*ga, 0, i); }
  ell(g, hx, hy, 18 + 10*q, (18 + 10*q)*.46, c, .35*ga, 1); };
LAYERS.formsig = (C, o) => { const {g, hx, hy, now, k} = C, c = FORM_COL[o.k] || C.R[1], q = ease(clamp(k*4)), live = C.live; if (live <= 0) return; add(g);
  const rr = 26*Math.min(1.25, C.grand*.85), harm = C.side === 'harm';
  ell(g, hx, hy, rr*q, rr*.48*q, c, .55*live, 1); ell(g, hx, hy, (rr - 5)*q, (rr - 5)*.48*q, C.R[2], .4*live, 1);
  const n = 6, spin = now*.9; for (let i = 0; i < n; i++){ const a0 = i/n*TAU + spin, a1 = a0 + TAU*2/n, dr = clamp(k*6 - i*.25);
    if (dr > 0) line(g, hx + Math.cos(a0)*(rr - 3), hy + Math.sin(a0)*(rr - 3)*.48, hx + Math.cos(a0) *(rr - 3) + (Math.cos(a1) - Math.cos(a0))*(rr - 3)*dr, hy + (Math.sin(a0) + (Math.sin(a1) - Math.sin(a0))*dr)*(rr - 3)*.48, c, .45*live, 1);
    part(g, 'rune', hx + Math.cos(-spin*1.3 + i/n*TAU)*(rr + 3), hy + Math.sin(-spin*1.3 + i/n*TAU)*(rr + 3)*.48, 1, C.R, .7*live*q, 0, i); }
  const gy = hy - 50 - (harm ? -6 : 6)*ease(u(C, C.W, C.I + .2)), ga = live*bell(clamp(k*1.6));      // the form's glyph: a diamond with a crest, its own colour
  poly(g, [[hx, gy - 5], [hx + 4, gy], [hx, gy + 5], [hx - 4, gy]], c, .75*ga, 1); px(g, hx - .5, gy - 9, 1, 3, c, .8*ga); px(g, hx - 2.5, gy - 8, 1, 2, c, .6*ga); px(g, hx + 1.5, gy - 8, 1, 2, c, .6*ga);
  if (harm) chev(g, hx, gy + 9, 3, c, .7*ga, true); else chev(g, hx, gy - 11, 3, c, .7*ga);
  glow(g, hx, gy, 10, c, .22*ga); glow(g, hx, hy, rr, c, .08*live*q); };
/* the Sunwarden's Aegis of Dawn: a dome of light ribbed like a sun, its rays turning on its skin, sun motes drifting up
   inside it, a gold rim on the ground with the dawn's sun at its crown */
LAYERS.aegis = (C, o) => { const {g, hx, hy, now, R} = C; C.I = Math.max(C.I, C.W + .08); const q = ease(u(C, C.W, C.W + .25)), live = 1 - u(C, .78, 1); if (q <= 0 || live <= 0) return;
  const R0 = 46*q, x = hx, y = hy - 3; add(g);
  g.beginPath(); g.ellipse(x, y, R0, R0*.8, 0, Math.PI, TAU); g.fillStyle = rgba(R[1], .08*live); g.fill(); ell(g, x, y + 1, R0, R0*.46, R[1], .8*live, 1.4);
  for (let i = 0; i < 9; i++){ const an = Math.PI + i/8*Math.PI, w = Math.sin(now*2 + i)*.06; g.strokeStyle = rgba(i % 2 ? R[0] : R[2], (.25 + .2*Math.sin(now*3 + i))*live); g.lineWidth = 1; g.beginPath();
    g.moveTo(x + Math.cos(an)*R0, y + Math.sin(an)*R0*.8); g.quadraticCurveTo(x + Math.cos(an + w)*R0*.6, y - R0*.55, x, y - R0*.8); g.stroke(); }
  for (let i = 0; i < 12; i++){ const ph = (now*.6 + i/12) % 1, an = i*2.4, rr = R0*.7*Math.sqrt((i + 1)/12); px(g, x + Math.cos(an)*rr, y - ph*R0*.7, 1, 2, R[0], live*(1 - ph)*.8); }
  const sy = y - R0*.8 - 6; ell(g, x, sy, 4, 4, R[0], .9*live, 1, true); for (let i = 0; i < 8; i++){ const an = i/8*TAU + now; line(g, x + Math.cos(an)*6, sy + Math.sin(an)*6, x + Math.cos(an)*9, sy + Math.sin(an)*9, R[1], .7*live); }
  glow(g, x, sy, 14, R[1], .3*live); glow(g, x, y - R0*.3, R0*.9, R[2], .1*live); };
/* the Packlord's Stampede: spirit elk running down the line, antlers lowered, the ground thrown up behind each, wisps of
   them trailing; they fade as they pass the last foe */
LAYERS.herd = (C, o) => { const {g, hx, hy, tx, ty, now, R} = C; C.I = Math.max(C.I, C.W + .2); const q = u(C, C.W, C.W + .55), live = 1 - u(C, .74, 1); if (q <= 0 || live <= 0) return;
  const n = o.n || 3, dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy) || 1, ux = dx/L, uy = dy/L, ex = hx + ux*L*.92, ey = hy + uy*L*.92;
  for (let i = 0; i < n; i++){ const t = clamp(q*1.25 - i*.12), off = (i - (n - 1)/2)*9, x = hx + (ex - hx)*t - uy*off, y = hy + (ey - hy)*t + ux*off*.5, fc = dx >= 0 ? 1 : -1, a = live*bell(clamp(t*1.15));
    if (a <= .02) continue; add(g); glow(g, x, y - 10, 14, R[1], .3*a); beast(g, 'wolf', x, y, fc, R, a*.85, now, 1);
    for (let j = 0; j < 4; j++){ const s2 = j - 1.5; line(g, x + fc*6, y - 18, x + fc*(9 + j), y - 24 - Math.abs(s2)*2, R[0], .8*a); }      // the antlers, branching
    paint(g); for (let j = 0; j < 4; j++) part(g, 'chunk', x - ux*(6 + j*5), y - uy*(6 + j*5)*.5 - j, 1, ELEM.earth.ramp, a*(1 - j*.22), j, j); add(g);
    for (let j = 0; j < 5; j++) part(g, 'wisp', x - ux*(8 + j*7), y - 8 - uy*(8 + j*7)*.5, 0, R, a*(1 - j*.18), 0); } };
/* the Nightblade's Death Lotus: a lotus of green-black petals opening over each foe she passes through, venom beading off
   the petals' tips, a dark stem of her path joining them */
LAYERS.lotus = (C, o) => { const {g, now, R} = C; C.I = Math.max(C.I, C.W + .16); const q = u(C, C.I, C.I + .35), live = 1 - u(C, .78, 1); if (q <= 0 || live <= 0) return;
  const pts = (C.foes.length ? C.foes : [[C.tx, C.ty]]).slice(0, 3); add(g);
  for (let i = 1; i < pts.length; i++) line(g, pts[i - 1][0], pts[i - 1][1] - 12, pts[i][0], pts[i][1] - 12, R[3], .5*live*q, 2);
  pts.forEach(([x, y0], j) => { const y = y0 - 14, t = ease(clamp(q*1.3 - j*.15)); if (t <= 0) return;
    for (let i = 0; i < 8; i++){ const an = i/8*TAU + j + now*.4, r = 4 + 9*t, cx = x + Math.cos(an)*r*.8, cy = y + Math.sin(an)*r*.45;
      poly(g, [[x, y], [cx + Math.cos(an + 1.2)*3, cy + Math.sin(an + 1.2)*2], [x + Math.cos(an)*r*1.3, y + Math.sin(an)*r*.6], [cx + Math.cos(an - 1.2)*3, cy + Math.sin(an - 1.2)*2]], i % 2 ? R[1] : R[2], .5*live*t);
      if (t > .7) part(g, 'bubble', x + Math.cos(an)*r*1.4, y + Math.sin(an)*r*.65 + (now*8 + i) % 6, 0, R, live*.7, 0); }
    ell(g, x, y, 2.5, 2, R[0], .9*live*t, 1, true); glow(g, x, y, 12, R[1], .28*live*t); }); };
/* the Rimecaller's Glacial Prison: a cage of ice crystals grows up round the strongest foe, facet by facet, each with a lit
   edge and a cold core; frost creeps out over the ground and snow motes hang still in the air */
LAYERS.prison = (C, o) => { const {g, tx, ty, now, R} = C; C.I = Math.max(C.I, C.W + .14); const q = ease(u(C, C.W + .06, C.W + .4)), live = 1 - u(C, .8, 1); if (q <= 0 || live <= 0) return;
  const x = tx, y = ty; paint(g); ell(g, x, y + 1, 18*q, 8*q, '200,230,255', .18*live, 1, true); add(g);
  for (let i = 0; i < 7; i++){ const an = i/7*TAU + .3, cx = x + Math.cos(an)*10, cy = y + Math.sin(an)*4.5, h = (16 + (i*7) % 9)*clamp(q*1.4 - i*.06), w = 4;
    if (h <= 0) continue; poly(g, [[cx - w, cy], [cx - w*.6, cy - h], [cx, cy - h - 5], [cx + w*.6, cy - h], [cx + w, cy]], i % 2 ? R[2] : R[1], .38*live);
    line(g, cx - w*.6, cy - h, cx, cy - h - 5, R[0], .9*live); line(g, cx, cy - h - 5, cx, cy, R[0], .3*live); }
  for (let i = 0; i < 10; i++){ const an = i/10*TAU, r = 14 + 6*q; line(g, x + Math.cos(an)*r*.5, y + Math.sin(an)*r*.22, x + Math.cos(an)*r, y + Math.sin(an)*r*.45, R[1], .45*live*q); }
  for (let i = 0; i < 8; i++) part(g, 'shard', x - 12 + (i*7) % 24, y - 30 + ((i*11) % 18) + Math.sin(now + i)*.5, 0, R, .6*live*q, 0); glow(g, x, y - 12, 20, R[1], .26*live*q); };
/* the Blightblade's Black Covenant: a ring of black runes spreads out over the ground from him, each foe it reaches tied to
   it by a green thread that tightens, a sigil of the pact hung over each */
LAYERS.covenant = (C, o) => { const {g, hx, hy, now, R} = C; C.I = Math.max(C.I, C.W + .2); const q = ease(u(C, C.W, C.W + .4)), live = 1 - u(C, .8, 1); if (q <= 0 || live <= 0) return;
  const rr = 64*q; paint(g); ell(g, hx, hy, rr, rr*.48, R[4], .35*live, 3); add(g); ell(g, hx, hy, rr, rr*.48, R[1], .6*live, 1);
  for (let i = 0; i < 16; i++){ const an = i/16*TAU - now*.3; part(g, 'rune', hx + Math.cos(an)*rr, hy + Math.sin(an)*rr*.48, 1, R, .8*live, 0, i); }
  C.foes.forEach(([x, y], j) => { const t = clamp(q*1.5 - .3 - j*.1); if (t <= 0) return; const mx = (hx + x)/2, my = (hy + y)/2 - 10*(1 - t);
    g.strokeStyle = rgba(ELEM.fel.ramp[1], .6*live*t); g.lineWidth = 1; g.beginPath(); g.moveTo(hx, hy - 12); g.quadraticCurveTo(mx, my - 12, x, y - 14); g.stroke();
    poly(g, [[x, y - 40], [x + 4, y - 35], [x, y - 30], [x - 4, y - 35]], R[2], .6*live*t, 1); px(g, x - .5, y - 36, 1, 2, ELEM.fel.ramp[0], .9*live*t); }); };
export const LAYER_NAMES = Object.keys(LAYERS);      // passives are never cast; their quiet marks are drawn with what lasts (view/skillfx.js drawLasting)

/* ------------------------------------------------------------------ the light a cast gives the scene (view/lightcast.js
   through view/world.js): a soft pool at the hand while it gathers, at the impact as it lands, on each friend it blesses */
export function spellLights(f, run, pos){ const L = SPELLS[f.sid]; if (!L) return []; const caster = whoIs(run, f.id); if (gone(caster)) return [];
  const P = pos || (e => [e.x, e.y]), k = clamp(f.t/f.life), c = (ELEM[L[0]] || ELEM.steel).ramp[1], out = [], [cx, cy] = P(caster), T = whoIs(run, f.tid), [tx, ty] = T && !gone(T) ? P(T) : [f.tx, f.ty];
  const a0 = .7*Math.min(1, k*12)*(1 - k)*(1 - k); if (a0 > .03) out.push({kind: 'hand', x: cx, y: cy, z: 16, r: 70, c, a: a0});
  const imp = Math.max(0, 1 - Math.abs(k - .38)/.3); if (imp > .05 && (Math.abs(tx - cx) + Math.abs(ty - cy) > .5)) out.push({kind: 'impact', x: tx, y: ty, z: 12, r: 80, c, a: .8*imp});
  grandLights(f, out); return out; }
